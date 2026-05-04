using OllamaSharp;

namespace JC.Server.Modules.AskAI
{
    public interface IVectorIntentService
    {
        /// <summary>
        /// Returns intent keys sorted by cosine-similarity descending, above the threshold.
        /// Each call lazily initializes embeddings on first use.
        /// </summary>
        Task<List<(string Intent, float Score)>> FindIntentsAsync(
            string query,
            float threshold = 0.35f,
            CancellationToken ct = default);
    }

    /// <summary>
    /// Singleton service that:
    ///   1. Defines rich multi-sentence descriptions for each intent.
    ///   2. Embeds them once on first use via Ollama nomic-embed-text.
    ///   3. For every user query, embeds the query and returns intents ranked by cosine similarity.
    ///
    /// Why this is more accurate than keyword matching:
    ///   - Handles synonyms, typos, paraphrasing, and bilingual queries automatically.
    ///   - A question like "barang apa yang sudah menipis?" is semantically close to
    ///     the stock intent even though the word "stok" never appears.
    /// </summary>
    public sealed class VectorIntentService : IVectorIntentService, IDisposable
    {
        // ---------------------------------------------------------------
        // Intent descriptions — write them like natural questions / phrases
        // so they live in the same embedding space as user queries.
        // ---------------------------------------------------------------
        private static readonly Dictionary<string, string[]> IntentDescriptions = new(StringComparer.OrdinalIgnoreCase)
        {
            ["purchase_order"] =
            [
                "purchase order pembelian beli barang dari supplier",
                "berapa jumlah purchase order hari ini atau bulan ini",
                "daftar PO yang sudah dibuat atau yang masih pending",
                "total nilai transaksi pembelian ke vendor pemasok",
                "order pembelian yang belum diterima atau sudah selesai"
            ],
            ["sales_order"] =
            [
                "sales order penjualan jual barang ke customer pelanggan",
                "berapa jumlah sales order hari ini atau bulan ini",
                "daftar SO yang sudah dibuat atau yang masih pending",
                "total nilai transaksi penjualan ke pembeli klien",
                "order penjualan yang belum dikirim atau sudah selesai"
            ],
            ["purchase_receipt"] =
            [
                "purchase receipt penerimaan barang dari supplier",
                "goods receipt nota penerimaan barang masuk gudang",
                "barang yang sudah diterima dari vendor pemasok",
                "GRN daftar penerimaan pembelian receipt pembelian"
            ],
            ["stock"] =
            [
                "stok persediaan inventory barang tersedia di gudang",
                "berapa sisa stok produk yang ada di sistem",
                "barang apa saja yang hampir habis atau stok rendah",
                "cek ketersediaan barang stock opname lokasi gudang",
                "barang yang menipis habis kritis perlu reorder"
            ],
            ["customer"] =
            [
                "customer pelanggan pembeli klien terdaftar",
                "berapa jumlah customer aktif dalam database",
                "daftar nama pelanggan yang ada di sistem"
            ],
            ["supplier"] =
            [
                "supplier pemasok vendor terdaftar dalam sistem",
                "berapa jumlah supplier aktif dalam database",
                "daftar nama pemasok vendor yang ada di sistem"
            ],
            ["user"] =
            [
                "user pengguna akun login yang terdaftar",
                "berapa jumlah user aktif dalam aplikasi ini",
                "siapa saja pengguna yang bisa masuk ke sistem",
                "daftar akun username yang ada di database"
            ],
            ["role"] =
            [
                "role peran hak akses permission jabatan level",
                "berapa banyak role yang ada di aplikasi",
                "apa saja hak akses yang tersedia dalam sistem",
                "daftar role permission yang digunakan"
            ],
            ["password"] =
            [
                "password kata sandi reset ganti ubah lupa",
                "bagaimana cara mengganti password akun",
                "lupa password tidak bisa login reset akun",
                "ubah kata sandi change password fitur ganti password"
            ],
            ["schema"] =
            [
                "tabel database skema struktur entitas daftar tabel",
                "apa saja tabel yang ada di database sistem ini",
                "struktur database skema relasi antar tabel",
                "daftar entitas model data yang tersedia"
            ]
        };

        private readonly OllamaApiClient _ollama;
        private readonly ILogger<VectorIntentService> _logger;
        private readonly string _embedModel;
        private readonly SemaphoreSlim _initLock = new(1, 1);

        // Flat list of (intentKey, averagedEmbedding)
        private List<(string Intent, float[] Vector)>? _intentVectors;

        public VectorIntentService(HttpClient httpClient, IConfiguration configuration, ILogger<VectorIntentService> logger)
        {
            _logger = logger;
            _embedModel = configuration["Ollama:EmbedModel"] ?? "nomic-embed-text";
            _ollama = new OllamaApiClient(httpClient) { SelectedModel = _embedModel };
        }

        public async Task<List<(string Intent, float Score)>> FindIntentsAsync(
            string query,
            float threshold = 0.35f,
            CancellationToken ct = default)
        {
            await EnsureInitializedAsync(ct);

            var queryVec = await EmbedAsync(query, ct);
            if (queryVec is null) return [];

            var results = _intentVectors!
                .Select(iv => (iv.Intent, Score: CosineSimilarity(queryVec, iv.Vector)))
                .Where(r => r.Score >= threshold)
                .OrderByDescending(r => r.Score)
                .ToList();

            if (results.Count > 0)
                _logger.LogDebug("VectorIntent top match: {Intent} ({Score:F3}) for query: {Query}",
                    results[0].Intent, results[0].Score, query);

            return results;
        }

        // ---------------------------------------------------------------
        // Private helpers
        // ---------------------------------------------------------------

        private async Task EnsureInitializedAsync(CancellationToken ct)
        {
            if (_intentVectors is not null) return;

            await _initLock.WaitAsync(ct);
            try
            {
                if (_intentVectors is not null) return;

                _logger.LogInformation("Initializing VectorIntentService — embedding {Count} intent groups with model {Model}",
                    IntentDescriptions.Count, _embedModel);

                var vectors = new List<(string Intent, float[] Vector)>();

                foreach (var (intent, descriptions) in IntentDescriptions)
                {
                    // Embed each description phrase and average them → a centroid for the intent
                    var embeds = new List<float[]>();
                    foreach (var desc in descriptions)
                    {
                        var vec = await EmbedAsync(desc, ct);
                        if (vec is not null) embeds.Add(vec);
                    }

                    if (embeds.Count > 0)
                        vectors.Add((intent, Average(embeds)));
                }

                _intentVectors = vectors;
                _logger.LogInformation("VectorIntentService initialized with {Count} intent vectors", vectors.Count);
            }
            finally
            {
                _initLock.Release();
            }
        }

        private async Task<float[]?> EmbedAsync(string text, CancellationToken ct)
        {
            try
            {
                var response = await _ollama.EmbedAsync(new OllamaSharp.Models.EmbedRequest
                {
                    Model = _embedModel,
                    Input = [text]
                }, ct);

                var vec = response?.Embeddings?.FirstOrDefault();
                return vec is null ? null : Normalize(vec);
            }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "Failed to embed text (model={Model}): {Text}", _embedModel, text[..Math.Min(60, text.Length)]);
                return null;
            }
        }

        private static float[] Average(List<float[]> vecs)
        {
            var len = vecs[0].Length;
            var avg = new float[len];
            foreach (var v in vecs)
                for (int i = 0; i < len; i++)
                    avg[i] += v[i];
            for (int i = 0; i < len; i++)
                avg[i] /= vecs.Count;
            return Normalize(avg);
        }

        private static float[] Normalize(float[] v)
        {
            double mag = Math.Sqrt(v.Sum(x => (double)x * x));
            if (mag == 0) return v;
            return v.Select(x => (float)(x / mag)).ToArray();
        }

        private static float CosineSimilarity(float[] a, float[] b)
        {
            // Both vectors are already normalized, so dot product = cosine similarity
            var len = Math.Min(a.Length, b.Length);
            double dot = 0;
            for (int i = 0; i < len; i++) dot += a[i] * b[i];
            return (float)dot;
        }

        public void Dispose() => _initLock.Dispose();
    }
}

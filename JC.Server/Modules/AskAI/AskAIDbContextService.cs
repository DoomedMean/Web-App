using JC.Server.Data;
using Microsoft.EntityFrameworkCore;
using System.Text;
using System.Text.RegularExpressions;

namespace JC.Server.Modules.AskAI
{
    /// <summary>
    /// Builds a database-aware context string injected as system prompt into Ollama.
    ///
    /// Intent detection is done via vector embeddings (VectorIntentService):
    ///   1. User query is embedded using nomic-embed-text (Ollama).
    ///   2. Cosine similarity is computed against pre-embedded intent centroids.
    ///   3. All intents above threshold trigger their DB data fetcher.
    ///
    /// This replaces the old keyword/ContainsAny approach which had low accuracy.
    /// </summary>
    public class AskAIDbContextService : IAskAIDbContextService
    {
        private readonly AppDbContext _db;
        private readonly IVectorIntentService _vectorIntent;

        private static readonly string[] LowStockKeywords = ["rendah", "low", "habis", "menipis", "kritis", "hampir habis", "sedikit"];

        public AskAIDbContextService(AppDbContext db, IVectorIntentService vectorIntent)
        {
            _db = db;
            _vectorIntent = vectorIntent;
        }

        public async Task<string> BuildSystemContextAsync(string userMessage, CancellationToken ct = default)
        {
            var sb = new StringBuilder();
            var now = DateTime.Now;

            // System prompt header — always injected
            sb.AppendLine($"Hari ini adalah {now:dddd, dd MMMM yyyy} pukul {now:HH:mm}.");
            sb.AppendLine("Kamu adalah asisten bisnis yang memiliki akses ke data NYATA dari database sistem ini.");
            sb.AppendLine("ATURAN WAJIB:");
            sb.AppendLine("1. HANYA jawab berdasarkan DATA yang tersedia di bawah ini.");
            sb.AppendLine("2. Jika data TIDAK ada di bawah, jawab: 'Data tidak tersedia untuk pertanyaan ini.'");
            sb.AppendLine("3. DILARANG mengarang angka, nama, atau informasi apapun.");
            sb.AppendLine("4. Jawab singkat, jelas, dan dalam Bahasa Indonesia.");
            sb.AppendLine();

            var normalized = Normalize(userMessage);
            var dateRange  = ExtractDate(normalized, now);

            // Vector-based intent detection
            var intents = await _vectorIntent.FindIntentsAsync(userMessage, threshold: 0.35f, ct);

            // No intent detected → inject a brief DB summary
            if (intents.Count == 0)
            {
                await AppendSummaryAsync(sb, ct);
                return sb.ToString();
            }

            // De-duplicate: take only unique intents
            var processed = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
            foreach (var (intent, _) in intents)
            {
                if (!processed.Add(intent)) continue;
                switch (intent)
                {
                    case "purchase_order":
                        await AppendPurchaseOrdersAsync(sb, dateRange, ct);
                        break;
                    case "sales_order":
                        await AppendSalesOrdersAsync(sb, dateRange, ct);
                        break;
                    case "purchase_receipt":
                        await AppendPurchaseReceiptsAsync(sb, dateRange, ct);
                        break;
                    case "stock":
                        await AppendStockAsync(sb, normalized, ct);
                        break;
                    case "customer":
                        await AppendCustomersAsync(sb, ct);
                        break;
                    case "supplier":
                        await AppendSuppliersAsync(sb, ct);
                        break;
                    case "user":
                        await AppendUsersAsync(sb, ct);
                        break;
                    case "role":
                        await AppendRolesAsync(sb, ct);
                        break;
                    case "password":
                        AppendPasswordGuidance(sb);
                        break;
                    case "schema":
                        AppendSchema(sb);
                        break;
                }
            }

            return sb.ToString();
        }

        // -------------------------------------------------------
        // Data fetchers
        // -------------------------------------------------------

        private async Task AppendPurchaseOrdersAsync(StringBuilder sb, DateTime? dateRange, CancellationToken ct)
        {
            var query = _db.PurchaseOrders.AsNoTracking();
            if (dateRange.HasValue)
                query = query.Where(x => x.OrderDate.Date == dateRange.Value.Date);

            var data = await query
                .OrderByDescending(x => x.OrderDate)
                .Take(50)
                .Select(x => new { x.PurchaseOrderNo, x.SupplierName, x.OrderDate, x.TotalAmount, x.Status })
                .ToListAsync(ct);

            var label = dateRange.HasValue ? $" ({dateRange.Value:dd MMM yyyy})" : " (50 terbaru)";
            sb.AppendLine($"=== DATA PURCHASE ORDER{label} ===");
            sb.AppendLine($"Jumlah: {data.Count} PO");
            foreach (var d in data)
                sb.AppendLine($"  - {d.PurchaseOrderNo} | {d.SupplierName} | {d.OrderDate:dd/MM/yyyy} | Rp {d.TotalAmount:#,0} | {d.Status}");
            sb.AppendLine();
        }

        private async Task AppendSalesOrdersAsync(StringBuilder sb, DateTime? dateRange, CancellationToken ct)
        {
            var query = _db.SalesOrders.AsNoTracking();
            if (dateRange.HasValue)
                query = query.Where(x => x.OrderDate.Date == dateRange.Value.Date);

            var data = await query
                .OrderByDescending(x => x.OrderDate)
                .Take(50)
                .Select(x => new { x.SalesOrderNo, x.CustomerName, x.OrderDate, x.TotalAmount, x.Status })
                .ToListAsync(ct);

            var label = dateRange.HasValue ? $" ({dateRange.Value:dd MMM yyyy})" : " (50 terbaru)";
            sb.AppendLine($"=== DATA SALES ORDER{label} ===");
            sb.AppendLine($"Jumlah: {data.Count} SO");
            foreach (var d in data)
                sb.AppendLine($"  - {d.SalesOrderNo} | {d.CustomerName} | {d.OrderDate:dd/MM/yyyy} | Rp {d.TotalAmount:#,0} | {d.Status}");
            sb.AppendLine();
        }

        private async Task AppendPurchaseReceiptsAsync(StringBuilder sb, DateTime? dateRange, CancellationToken ct)
        {
            var query = _db.PurchaseReceipts.AsNoTracking();
            if (dateRange.HasValue)
                query = query.Where(x => x.ReceiptDate.Date == dateRange.Value.Date);

            var count = await query.CountAsync(ct);
            var label = dateRange.HasValue ? $" ({dateRange.Value:dd MMM yyyy})" : "";
            sb.AppendLine($"=== DATA PURCHASE RECEIPT{label} ===");
            sb.AppendLine($"Jumlah: {count} receipt");
            sb.AppendLine();
        }

        private async Task AppendStockAsync(StringBuilder sb, string normalized, CancellationToken ct)
        {
            var isLowOnly = LowStockKeywords.Any(k => normalized.Contains(k, StringComparison.OrdinalIgnoreCase));

            var baseQuery = _db.ProductStocks.AsNoTracking()
                .Select(x => new
                {
                    ProductCode = x.Product.ProductCode,
                    ProductName = x.Product.ProductName,
                    LocationName = x.Location.LocationName,
                    x.Stock
                });

            if (isLowOnly)
                baseQuery = baseQuery.Where(x => x.Stock <= 10);

            var stocks = await baseQuery
                .OrderBy(x => x.ProductName)
                .ThenBy(x => x.LocationName)
                .Take(100)
                .ToListAsync(ct);

            var title = isLowOnly ? "DATA STOK RENDAH (qty ≤ 10)" : "DATA STOK SEMUA PRODUK (maks 100)";
            sb.AppendLine($"=== {title} ===");
            sb.AppendLine($"Total: {stocks.Count} baris");
            if (stocks.Count > 0)
            {
                sb.AppendLine("Kode | Nama Produk | Lokasi | Stok");
                foreach (var s in stocks)
                    sb.AppendLine($"  - {s.ProductCode} | {s.ProductName} | {s.LocationName} | {s.Stock}");
            }
            else
            {
                sb.AppendLine("Tidak ada data stok ditemukan.");
            }
            sb.AppendLine();
        }

        private async Task AppendCustomersAsync(StringBuilder sb, CancellationToken ct)
        {
            var count = await _db.Customers.AsNoTracking().CountAsync(ct);
            sb.AppendLine("=== DATA CUSTOMER ===");
            sb.AppendLine($"Total customer terdaftar: {count}");
            sb.AppendLine();
        }

        private async Task AppendSuppliersAsync(StringBuilder sb, CancellationToken ct)
        {
            var count = await _db.Suppliers.AsNoTracking().CountAsync(ct);
            sb.AppendLine("=== DATA SUPPLIER ===");
            sb.AppendLine($"Total supplier terdaftar: {count}");
            sb.AppendLine();
        }

        private async Task AppendUsersAsync(StringBuilder sb, CancellationToken ct)
        {
            var users = await _db.Users.AsNoTracking()
                .Select(x => new { x.UserName, x.isActive })
                .ToListAsync(ct);

            sb.AppendLine("=== DATA USER ===");
            sb.AppendLine($"Total user terdaftar: {users.Count}");
            foreach (var u in users)
                sb.AppendLine($"  - {u.UserName} | {(u.isActive ? "Aktif" : "Nonaktif")}");
            sb.AppendLine();
        }

        private async Task AppendRolesAsync(StringBuilder sb, CancellationToken ct)
        {
            var roles = await _db.Roles.AsNoTracking()
                .Select(x => new { x.RoleName, x.Description, x.isActive })
                .OrderBy(x => x.RoleName)
                .ToListAsync(ct);

            sb.AppendLine("=== DATA ROLE ===");
            sb.AppendLine($"Total role terdaftar: {roles.Count}");
            foreach (var r in roles)
                sb.AppendLine($"  - {r.RoleName} | {r.Description ?? "-"} | {(r.isActive ? "Aktif" : "Nonaktif")}");
            sb.AppendLine();
        }

        private static void AppendPasswordGuidance(StringBuilder sb)
        {
            sb.AppendLine("=== INFORMASI GANTI PASSWORD ===");
            sb.AppendLine("Untuk mengganti atau mereset password, gunakan fitur yang tersedia di aplikasi:");
            sb.AppendLine("  - URL: /change-password");
            sb.AppendLine("  - Navigasi: Menu User → Change Password");
            sb.AppendLine("  - Masukkan password lama dan password baru, lalu konfirmasi.");
            sb.AppendLine("Jika lupa password dan tidak bisa login, hubungi Administrator sistem.");
            sb.AppendLine();
        }

        private static void AppendSchema(StringBuilder sb)
        {
            var tables = new[]
            {
                "User", "Role", "RolePermission",
                "Product", "Category", "UoM", "ProductUoM", "ProductStock", "ProductImage",
                "Supplier", "Customer", "Location", "Bin",
                "PurchaseOrder", "PurchaseOrderDetail", "PurchaseOrderType",
                "PurchaseReceipt", "PurchaseReceiptDetail",
                "PurchaseReturn", "PurchaseReturnDetail",
                "SalesOrder", "SalesOrderDetail",
                "SalesDelivery", "SalesDeliveryDetail",
                "SalesReturn", "SalesReturnDetail",
                "StockMovement", "StockAdjustment", "StockAdjustmentDetail",
                "StockOpname", "StockOpnameDetail", "StockPlacement",
                "TransactionType", "ReturnType", "Reason",
                "InvoiceCustomer", "InvoiceCustomerDetail",
                "InvoiceSupplier", "InvoiceSupplierDetail",
                "RefreshToken", "DocumentSequence", "Audit"
            };

            sb.AppendLine("=== DAFTAR TABEL DATABASE (NYATA) ===");
            sb.AppendLine($"Total: {tables.Length} tabel");
            foreach (var t in tables)
                sb.AppendLine($"  - {t}");
            sb.AppendLine();
        }

        private async Task AppendSummaryAsync(StringBuilder sb, CancellationToken ct)
        {
            var poCount       = await _db.PurchaseOrders.AsNoTracking().CountAsync(ct);
            var soCount       = await _db.SalesOrders.AsNoTracking().CountAsync(ct);
            var productCount  = await _db.Products.AsNoTracking().CountAsync(ct);
            var customerCount = await _db.Customers.AsNoTracking().CountAsync(ct);
            var userCount     = await _db.Users.AsNoTracking().CountAsync(ct);
            var roleCount     = await _db.Roles.AsNoTracking().CountAsync(ct);

            sb.AppendLine("=== RINGKASAN DATABASE ===");
            sb.AppendLine($"  - Total Purchase Order : {poCount}");
            sb.AppendLine($"  - Total Sales Order    : {soCount}");
            sb.AppendLine($"  - Total Produk         : {productCount}");
            sb.AppendLine($"  - Total Customer       : {customerCount}");
            sb.AppendLine($"  - Total User           : {userCount}");
            sb.AppendLine($"  - Total Role           : {roleCount}");
            sb.AppendLine();
        }

        // -------------------------------------------------------
        // Text normalization (kept for low-stock detection)
        // -------------------------------------------------------
        private static string Normalize(string input)
        {
            var s = input.ToLowerInvariant()
                 .Replace("suplier", "supplier")
                 .Replace("suplaier", "supplier")
                 .Replace("custumer", "customer")
                 .Replace("cusotmer", "customer")
                 .Replace("stck", "stok")
                 .Replace("stoock", "stok")
                 .Replace("invntory", "inventory");
            return Regex.Replace(s, @"\s+", " ").Trim();
        }

        // -------------------------------------------------------
        // Date extraction
        // -------------------------------------------------------
        private static DateTime? ExtractDate(string msg, DateTime now)
        {
            if (msg.Contains("hari ini") || msg.Contains("today"))    return now.Date;
            if (msg.Contains("kemarin")  || msg.Contains("yesterday")) return now.Date.AddDays(-1);

            var months = new Dictionary<string, int>(StringComparer.OrdinalIgnoreCase)
            {
                {"januari",1},{"februari",2},{"maret",3},{"april",4},
                {"mei",5},{"juni",6},{"juli",7},{"agustus",8},
                {"september",9},{"oktober",10},{"november",11},{"desember",12},
                {"jan",1},{"feb",2},{"mar",3},{"apr",4},{"may",5},{"jun",6},
                {"jul",7},{"aug",8},{"sep",9},{"oct",10},{"nov",11},{"dec",12}
            };

            foreach (var (name, month) in months)
            {
                var idx = msg.IndexOf(name, StringComparison.OrdinalIgnoreCase);
                if (idx < 0) continue;
                var before  = msg[..idx].TrimEnd();
                var dayStr  = new string(before.Reverse().TakeWhile(char.IsDigit).Reverse().ToArray());
                if (!int.TryParse(dayStr, out var day) || day is < 1 or > 31) continue;
                var after   = msg[(idx + name.Length)..].TrimStart();
                var yearStr = new string(after.TakeWhile(char.IsDigit).ToArray());
                var year    = yearStr.Length == 4 && int.TryParse(yearStr, out var y) ? y : now.Year;
                try { return new DateTime(year, month, day); } catch { continue; }
            }

            var m1 = Regex.Match(msg, @"\b(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})\b");
            if (m1.Success && DateTime.TryParse(
                    $"{m1.Groups[3].Value}-{m1.Groups[2].Value}-{m1.Groups[1].Value}", out var d1))
                return d1;

            var m2 = Regex.Match(msg, @"\b(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})\b");
            if (m2.Success && DateTime.TryParse(
                    $"{m2.Groups[1].Value}-{m2.Groups[2].Value}-{m2.Groups[3].Value}", out var d2))
                return d2;

            return null;
        }
    }
}


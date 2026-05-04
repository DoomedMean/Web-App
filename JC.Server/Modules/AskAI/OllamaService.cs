using OllamaSharp;
using OllamaSharp.Models.Chat;

namespace JC.Server.Modules.AskAI
{
    /// <summary>
    /// Wraps OllamaSharp for chat, generate, and model listing.
    /// </summary>
    public class OllamaService : IOllamaService
    {
        private readonly OllamaApiClient _ollama;
        private readonly ILogger<OllamaService> _logger;
        private readonly string _defaultModel;

        public OllamaService(HttpClient httpClient, IConfiguration configuration, ILogger<OllamaService> logger)
        {
            _logger = logger;
            _defaultModel = configuration["Ollama:DefaultModel"] ?? "llama3.2";
            _ollama = new OllamaApiClient(httpClient);
        }

        public async Task<AskAIResponse> GenerateAsync(AskAIRequest request, CancellationToken cancellationToken = default)
        {
            var model = request.Model ?? _defaultModel;
            _logger.LogInformation("Sending generate request to Ollama. Model: {Model}", model);
            _ollama.SelectedModel = model;

            var sb = new System.Text.StringBuilder();
            string? doneReason = null;
            await foreach (var token in _ollama.GenerateAsync(request.Prompt, cancellationToken: cancellationToken))
            {
                if (token is null) continue;
                sb.Append(token.Response);
                if (token.Done) doneReason = (token as OllamaSharp.Models.GenerateDoneResponseStream)?.DoneReason;
            }

            return new AskAIResponse
            {
                Model = model,
                Response = sb.ToString(),
                Done = true,
                DoneReason = doneReason
            };
        }

        public async Task<AskAIChatResponse> ChatAsync(AskAIChatRequest request, CancellationToken cancellationToken = default)
        {
            var model = request.Model ?? _defaultModel;
            _logger.LogInformation("Sending chat request to Ollama. Model: {Model}", model);
            _ollama.SelectedModel = model;

            var ollamaMessages = request.Messages
                .Select(m => new Message(
                    m.Role == "user" ? ChatRole.User :
                    m.Role == "assistant" ? ChatRole.Assistant :
                    ChatRole.System,
                    m.Content))
                .ToList();

            var sb = new System.Text.StringBuilder();
            string? doneReason = null;
            await foreach (var token in _ollama.ChatAsync(new OllamaSharp.Models.Chat.ChatRequest
            {
                Model = model,
                Messages = ollamaMessages,
                Stream = false
            }, cancellationToken: cancellationToken))
            {
                if (token is null) continue;
                sb.Append(token.Message?.Content ?? string.Empty);
                if (token.Done) doneReason = (token as OllamaSharp.Models.Chat.ChatDoneResponseStream)?.DoneReason;
            }

            return new AskAIChatResponse
            {
                Model = model,
                Message = new ChatMessage { Role = "assistant", Content = sb.ToString() },
                Done = true,
                DoneReason = doneReason
            };
        }

        public async Task<List<string>> GetModelsAsync(CancellationToken cancellationToken = default)
        {
            var models = await _ollama.ListLocalModelsAsync(cancellationToken);
            return models?.Select(m => m.Name).ToList() ?? [];
        }
    }
}

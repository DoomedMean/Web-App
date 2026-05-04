namespace JC.Server.Modules.AskAI
{
    public interface IOllamaService
    {
        Task<AskAIResponse> GenerateAsync(AskAIRequest request, CancellationToken cancellationToken = default);
        Task<AskAIChatResponse> ChatAsync(AskAIChatRequest request, CancellationToken cancellationToken = default);
        Task<List<string>> GetModelsAsync(CancellationToken cancellationToken = default);
    }
}

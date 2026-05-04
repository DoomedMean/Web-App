namespace JC.Server.Modules.AskAI
{
    public interface IAskAIDbContextService
    {
        Task<string> BuildSystemContextAsync(string userMessage, CancellationToken ct = default);
    }
}

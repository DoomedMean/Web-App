namespace JC.Server.Modules.AskAI
{
    public class AskAIRequest
    {
        public string Prompt { get; set; } = string.Empty;
        public string? Model { get; set; }
        public bool Stream { get; set; } = false;
    }

    public class AskAIResponse
    {
        public string Model { get; set; } = string.Empty;
        public string Response { get; set; } = string.Empty;
        public bool Done { get; set; }
        public long? TotalDuration { get; set; }
        public string? DoneReason { get; set; }
    }

    public class ChatMessage
    {
        public string Role { get; set; } = "user";
        public string Content { get; set; } = string.Empty;
    }

    public class AskAIChatRequest
    {
        public string? Model { get; set; }
        public List<ChatMessage> Messages { get; set; } = [];
        public bool Stream { get; set; } = false;
    }

    public class AskAIChatResponse
    {
        public string Model { get; set; } = string.Empty;
        public ChatMessage Message { get; set; } = new();
        public bool Done { get; set; }
        public long? TotalDuration { get; set; }
        public string? DoneReason { get; set; }
    }
}

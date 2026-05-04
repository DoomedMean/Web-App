using JC.Server.Modules.AskAI;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace JC.Server.Controllers.Admin.AI
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class AskAIController : ControllerBase
    {
        private readonly IOllamaService _ollamaService;
        private readonly IAskAIDbContextService _dbContextService;
        private readonly ILogger<AskAIController> _logger;

        public AskAIController(
            IOllamaService ollamaService,
            IAskAIDbContextService dbContextService,
            ILogger<AskAIController> logger)
        {
            _ollamaService = ollamaService;
            _dbContextService = dbContextService;
            _logger = logger;
        }

        /// <summary>
        /// Generate a single response from a prompt
        /// </summary>
        [HttpPost("generate")]
        public async Task<IActionResult> Generate([FromBody] AskAIRequest request, CancellationToken cancellationToken)
        {
            if (string.IsNullOrWhiteSpace(request.Prompt))
                return BadRequest(new { message = "Prompt is required." });

            var result = await _ollamaService.GenerateAsync(request, cancellationToken);
            return Ok(result);
        }

        /// <summary>
        /// Multi-turn chat with message history. Injects DB context + current date as system prompt.
        /// </summary>
        [HttpPost("chat")]
        public async Task<IActionResult> Chat([FromBody] AskAIChatRequest request, CancellationToken cancellationToken)
        {
            if (request.Messages == null || request.Messages.Count == 0)
                return BadRequest(new { message = "Messages are required." });

            // Get the last user message to detect intent
            var lastUserMessage = request.Messages
                .LastOrDefault(m => m.Role == "user")?.Content ?? string.Empty;

            // Build system context from DB + current date
            var systemContext = await _dbContextService.BuildSystemContextAsync(lastUserMessage, cancellationToken);

            // Prepend system message if not already present
            var messagesWithContext = new List<ChatMessage>();
            if (request.Messages.FirstOrDefault()?.Role != "system")
            {
                messagesWithContext.Add(new ChatMessage { Role = "system", Content = systemContext });
            }
            messagesWithContext.AddRange(request.Messages);

            var enrichedRequest = new AskAIChatRequest
            {
                Model = request.Model,
                Messages = messagesWithContext,
                Stream = request.Stream
            };

            var result = await _ollamaService.ChatAsync(enrichedRequest, cancellationToken);
            return Ok(result);
        }

        /// <summary>
        /// Get list of available models from local Ollama
        /// </summary>
        [HttpGet("models")]
        public async Task<IActionResult> GetModels(CancellationToken cancellationToken)
        {
            var models = await _ollamaService.GetModelsAsync(cancellationToken);
            return Ok(new { models });
        }
    }
}

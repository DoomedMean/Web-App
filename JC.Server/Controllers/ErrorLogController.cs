using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace JC.Server.Controllers;

/// <summary>
/// Controller for logging client-side errors using Serilog
/// All errors are stored in ApplicationLogs collection via Serilog
/// </summary>
[ApiController]
[Route("api/[controller]")]
public class ErrorLogController : ControllerBase
{
    private readonly ILogger<ErrorLogController> _logger;
    private readonly IWebHostEnvironment _environment;

    public ErrorLogController(ILogger<ErrorLogController> logger, IWebHostEnvironment environment)
    {
        _logger = logger;
        _environment = environment;
    }

    /// <summary>
    /// Log client-side errors to ApplicationLogs via Serilog
    /// This endpoint is public (no auth required) to ensure errors are logged even if user is not authenticated
    /// </summary>
    /// <param name="dto">Error log data</param>
    /// <returns>Success or failure response</returns>
    [HttpPost]
    public IActionResult LogError([FromBody] ErrorLogDto dto)
    {
        try
        {
            // Get user info from JWT if authenticated
            int? userId = null;
            string? userName = null;

            if (User.Identity?.IsAuthenticated == true)
            {
                var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
                var userNameClaim = User.FindFirst(ClaimTypes.Name)?.Value;

                if (!string.IsNullOrEmpty(userIdClaim) && int.TryParse(userIdClaim, out var parsedUserId))
                {
                    userId = parsedUserId;
                }

                userName = userNameClaim;
            }

            // Get IP address
            var ipAddress = HttpContext.Connection.RemoteIpAddress?.ToString();

            // Log to Serilog with structured properties
            // This will be stored in ApplicationLogs collection (MongoDB + Console + File)
            _logger.LogError(
                "Client Error | Code: {ErrorCode} | Time: {ErrorTime} | Status: {StatusCode} | Endpoint: {Endpoint} | Method: {Method} | Message: {ErrorMessage} | Details: {ErrorDetails} | User: {UserName} ({UserId}) | IP: {IpAddress} | Environment: {Environment} | UserAgent: {UserAgent}",
                dto.ErrorCode,
                dto.ErrorTime,
                dto.StatusCode,
                dto.Endpoint,
                dto.Method,
                dto.ErrorMessage,
                dto.ErrorDetails,
                userName ?? "Anonymous",
                userId,
                ipAddress,
                _environment.EnvironmentName,
                dto.UserAgent
            );

            return Ok(new { message = "Error logged successfully" });
        }
        catch (Exception ex)
        {
            // If logging fails, at least log to console
            _logger.LogError(ex, "Failed to log client error");
            
            // Return 200 anyway to not disrupt user experience
            return Ok(new { message = "Error logging failed but noted" });
        }
    }
}

/// <summary>
/// DTO for logging client-side errors
/// </summary>
public class ErrorLogDto
{
    /// <summary>
    /// Error reference code shown to user (e.g., "REF-X5IT")
    /// </summary>
    public required string ErrorCode { get; set; }

    /// <summary>
    /// Error time (e.g., "11:21:56")
    /// </summary>
    public required string ErrorTime { get; set; }

    /// <summary>
    /// HTTP status code (optional)
    /// </summary>
    public int? StatusCode { get; set; }

    /// <summary>
    /// API endpoint that failed
    /// </summary>
    public string? Endpoint { get; set; }

    /// <summary>
    /// HTTP method (GET, POST, etc.)
    /// </summary>
    public string? Method { get; set; }

    /// <summary>
    /// Error message
    /// </summary>
    public string? ErrorMessage { get; set; }

    /// <summary>
    /// Error details (can be string or JSON)
    /// </summary>
    public string? ErrorDetails { get; set; }

    /// <summary>
    /// User agent (browser info)
    /// </summary>
    public string? UserAgent { get; set; }
}

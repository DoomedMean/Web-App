using JC.Server.Modules.Auths;
using System.Security.Claims;

namespace JC.Server.Middlewares
{
    public class TokenValidationMiddleware
    {
        private readonly RequestDelegate _next;
        private readonly ILogger<TokenValidationMiddleware> _logger;

        public TokenValidationMiddleware(RequestDelegate next, ILogger<TokenValidationMiddleware> logger)
        {
            _next = next;
            _logger = logger;
        }

        public async Task InvokeAsync(HttpContext context, IRefreshTokenRepository refreshTokenRepo)
        {
            // Only validate API routes
            if (!context.Request.Path.StartsWithSegments("/api"))
            {
                await _next(context);
                return;
            }

            // Allow refresh endpoint to handle its own validation
            if (context.Request.Path.StartsWithSegments("/api/Auth/refresh"))
            {
                await _next(context);
                return;
            }

            // Skip validation for anonymous endpoints
            var endpoint = context.GetEndpoint();
            var allowAnonymous = endpoint?.Metadata?.GetMetadata<Microsoft.AspNetCore.Authorization.IAllowAnonymous>() != null;
            var isLogin = endpoint?.DisplayName?.Contains("Login") == true;

            if (allowAnonymous || isLogin)
            {
                await _next(context);
                return;
            }

            // IMPORTANT: Only validate if user is actually authenticated
            // If not authenticated, let the request pass through and [Authorize] attribute will handle it
            if (context.User?.Identity?.IsAuthenticated != true)
            {
                await _next(context);
                return;
            }

            // Check if user is authenticated
            if (context.User?.Identity?.IsAuthenticated == true)
            {
                var userIdClaim = context.User.FindFirst(ClaimTypes.NameIdentifier)?.Value 
                    ?? context.User.FindFirst("sub")?.Value;

                if (int.TryParse(userIdClaim, out var userId))
                {
                    // Get the refresh token ID from JWT claims
                    var refreshTokenIdClaim = context.User.FindFirst("rtid")?.Value;

                    if (!string.IsNullOrEmpty(refreshTokenIdClaim))
                    {
                        // Check if THIS SPECIFIC refresh token is still active
                        var specificToken = await refreshTokenRepo.GetByTokenAsync(refreshTokenIdClaim);

                        if (specificToken == null || specificToken.IsRevoked)
                        {

                            // Check if token was replaced (force login from another device)
                            if (specificToken?.IsRevoked == true && specificToken.RevokedReason == "NEW_LOGIN")
                            {
                                _logger.LogWarning("Session replaced for user {UserId} - new login detected", userId);

                                // Get the new token info to show who logged in
                                var newToken = await refreshTokenRepo.GetByTokenAsync(specificToken.ReplacedByToken);

                                context.Response.StatusCode = StatusCodes.Status401Unauthorized;
                                context.Response.ContentType = "application/json";
                                await context.Response.WriteAsJsonAsync(new 
                                { 
                                    message = "Someone logged in to your account from another device.",
                                    code = "SESSION_REPLACED",
                                    details = new
                                    {
                                        newLoginIp = newToken?.CreatedByIp ?? "Unknown",
                                        newLoginTime = newToken?.CreatedAt.ToString("yyyy-MM-dd HH:mm:ss") ?? "Unknown",
                                        yourPreviousIp = specificToken.CreatedByIp ?? "Unknown"
                                    }
                                });
                                return;
                            }
                            else if (specificToken?.ExpiresAt <= DateTime.UtcNow)
                            {
                                // Token expired naturally
                                context.Response.StatusCode = StatusCodes.Status401Unauthorized;
                                context.Response.ContentType = "application/json";
                                await context.Response.WriteAsJsonAsync(new 
                                { 
                                    message = "Your session has expired. Please login again.",
                                    code = "SESSION_EXPIRED",
                                    details = new
                                    {
                                        expiredAt = specificToken?.ExpiresAt.ToString("yyyy-MM-dd HH:mm:ss") ?? "Unknown"
                                    }
                                });
                                return;
                            }
                            else
                            {
                                // Token was manually revoked or other reason
                                _logger.LogWarning("Session terminated for user {UserId}", userId);

                                context.Response.StatusCode = StatusCodes.Status401Unauthorized;
                                context.Response.ContentType = "application/json";
                                await context.Response.WriteAsJsonAsync(new 
                                { 
                                    message = "Your session has been terminated. Please login again.",
                                    code = "SESSION_TERMINATED",
                                    details = new
                                    {
                                        revokedAt = specificToken?.RevokedAt?.ToString("yyyy-MM-dd HH:mm:ss") ?? "Unknown",
                                        revokedByIp = specificToken?.RevokedByIp ?? "Unknown"
                                    }
                                });
                                return;
                            }
                        }
                    }
                    else
                    {
                        // Fallback: Old tokens without rtid claim - check if user has ANY active token
                        var hasActiveToken = await refreshTokenRepo.GetActiveByUserIdAsync(userId);

                        if (hasActiveToken == null)
                        {
                            _logger.LogWarning("No active token for user {UserId} - session terminated", userId);

                            context.Response.StatusCode = StatusCodes.Status401Unauthorized;
                            context.Response.ContentType = "application/json";
                            await context.Response.WriteAsJsonAsync(new 
                            { 
                                message = "Your session has been terminated. Please login again.",
                                code = "SESSION_TERMINATED"
                            });
                            return;
                        }
                    }
                }
                else
                {
                    _logger.LogWarning("Invalid user ID claim in token");
                }
            }

            await _next(context);
        }
    }

    public static class TokenValidationMiddlewareExtensions
    {
        public static IApplicationBuilder UseTokenValidation(this IApplicationBuilder builder)
        {
            return builder.UseMiddleware<TokenValidationMiddleware>();
        }
    }
}

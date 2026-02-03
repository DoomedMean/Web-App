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
            _logger.LogInformation("?? TokenValidationMiddleware: Request to {Path}", context.Request.Path);

            // Skip validation for anonymous endpoints
            var endpoint = context.GetEndpoint();
            var allowAnonymous = endpoint?.Metadata?.GetMetadata<Microsoft.AspNetCore.Authorization.IAllowAnonymous>() != null;
            
            if (allowAnonymous)
            {
                _logger.LogInformation("? Skipping validation - AllowAnonymous endpoint");
                await _next(context);
                return;
            }

            // Check if user is authenticated
            if (context.User?.Identity?.IsAuthenticated == true)
            {
                _logger.LogInformation("?? User is authenticated");
                
                var userIdClaim = context.User.FindFirst(ClaimTypes.NameIdentifier)?.Value 
                    ?? context.User.FindFirst("sub")?.Value;
                
                _logger.LogInformation("?? User ID Claim: {UserId}", userIdClaim);
                
                if (int.TryParse(userIdClaim, out var userId))
                {
                    // Get the refresh token ID from JWT claims
                    var refreshTokenIdClaim = context.User.FindFirst("rtid")?.Value;
                    
                    if (!string.IsNullOrEmpty(refreshTokenIdClaim))
                    {
                        // Check if THIS SPECIFIC refresh token is still active
                        var specificToken = await refreshTokenRepo.GetByTokenAsync(refreshTokenIdClaim);
                        
                        _logger.LogInformation("?? Refresh token from claim: {TokenPreview}", 
                            refreshTokenIdClaim.Substring(0, Math.Min(20, refreshTokenIdClaim.Length)) + "...");
                        _logger.LogInformation("?? Specific refresh token found: {Found}, Active: {Active}", 
                            specificToken != null, 
                            specificToken?.IsActive ?? false);
                        
                        if (specificToken == null || !specificToken.IsActive)
                        {
                            _logger.LogWarning("?? Token inactive. IsRevoked: {IsRevoked}, ExpiresAt: {ExpiresAt}, ReplacedByToken: {Replaced}", 
                                specificToken?.IsRevoked, 
                                specificToken?.ExpiresAt, 
                                !string.IsNullOrEmpty(specificToken?.ReplacedByToken));
                            
                            // Check if token was replaced (force login from another device)
                            if (specificToken?.IsRevoked == true && !string.IsNullOrEmpty(specificToken.ReplacedByToken))
                            {
                                // Get the new token info to show who logged in
                                var newToken = await refreshTokenRepo.GetByTokenAsync(specificToken.ReplacedByToken);
                                
                                _logger.LogWarning("? Session replaced by new login for user {UserId}. New login from IP: {IP} at {Time}", 
                                    userId, newToken?.CreatedByIp, newToken?.CreatedAt);
                                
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
                                _logger.LogWarning("? Refresh token expired for user {UserId}", userId);
                                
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
                                _logger.LogWarning("? Refresh token revoked for user {UserId}", userId);
                                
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
                        
                        _logger.LogInformation("? Specific refresh token validated for user {UserId}", userId);
                    }
                    else
                    {
                        // Fallback: Old tokens without rtid claim - check if user has ANY active token
                        _logger.LogWarning("?? No refresh token ID in JWT claims (old token). Checking user has any active token...");
                        
                        var hasActiveToken = await refreshTokenRepo.GetActiveByUserIdAsync(userId);
                        
                        _logger.LogInformation("?? Active refresh token found: {HasToken}", hasActiveToken != null);
                        
                        if (hasActiveToken == null)
                        {
                            _logger.LogWarning("? No active refresh token for user {UserId}. Terminating session.", userId);
                            
                            context.Response.StatusCode = StatusCodes.Status401Unauthorized;
                            context.Response.ContentType = "application/json";
                            await context.Response.WriteAsJsonAsync(new 
                            { 
                                message = "Your session has been terminated. Please login again.",
                                code = "SESSION_TERMINATED"
                            });
                            return;
                        }
                        
                        _logger.LogInformation("? Active token validated for user {UserId}", userId);
                    }
                }
                else
                {
                    _logger.LogWarning("?? Could not parse user ID from claim");
                }
            }
            else
            {
                _logger.LogWarning("?? User not authenticated but endpoint requires authorization");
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

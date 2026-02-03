using JC.Server.Modules.Auths;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace JC.Server.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly IAuthService _authService;
        private readonly IConfiguration _configuration;

        public AuthController(IAuthService authService, IConfiguration configuration)
        {
            _authService = authService;
            _configuration = configuration;
        }

        [HttpPost("login")]
        [AllowAnonymous]
        public async Task<IActionResult> Login([FromBody] LoginRequestDto dto)
        {
            var ipAddress = HttpContext.Connection.RemoteIpAddress?.ToString();
            var loginResult = await _authService.LoginAsync(dto, ipAddress);
            if (loginResult == null) return Unauthorized(new { message = "Invalid username or password" });
            if (!loginResult.IsActive) return Forbid();
            return Ok(loginResult);
        }

        [HttpPost("refresh")]
        [AllowAnonymous]
        public async Task<IActionResult> Refresh([FromBody] RefreshDto dto)
        {
            var ipAddress = HttpContext.Connection.RemoteIpAddress?.ToString();
            var result = await _authService.RefreshTokenAsync(dto.RefreshToken, ipAddress);
            
            if (result == null)
            {
                return Unauthorized(new { message = "Invalid or expired refresh token" });
            }

            return Ok(result);
        }

        [HttpPost("revoke")]
        [AllowAnonymous]
        public async Task<IActionResult> Revoke([FromBody] RefreshDto dto)
        {
            var ipAddress = HttpContext.Connection.RemoteIpAddress?.ToString();
            await _authService.RevokeTokenAsync(dto.RefreshToken, ipAddress);
            return Ok(new { message = "Token revoked successfully" });
        }

        [HttpPost("logout-all-devices")]
        [Authorize]
        public async Task<IActionResult> LogoutAllDevices()
        {
            var userIdClaim = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value 
                ?? User.FindFirst("sub")?.Value;
            
            if (!int.TryParse(userIdClaim, out var userId))
            {
                return Unauthorized(new { message = "Invalid user token" });
            }

            var ipAddress = HttpContext.Connection.RemoteIpAddress?.ToString();
            var refreshTokenRepo = HttpContext.RequestServices.GetRequiredService<IRefreshTokenRepository>();
            
            await refreshTokenRepo.RevokeAllByUserIdAsync(userId, ipAddress);
            
            return Ok(new { message = "All devices logged out successfully" });
        }

#if DEBUG
        [HttpGet("check-config")]
        [AllowAnonymous]
        public IActionResult CheckConfig()
        {
            var secretKey = _configuration["JwtSettings:SecretKey"];
            var issuer = _configuration["JwtSettings:Issuer"];
            var audience = _configuration["JwtSettings:Audience"];
            
            return Ok(new
            {
                HasSecretKey = !string.IsNullOrWhiteSpace(secretKey),
                SecretKeyLength = secretKey?.Length ?? 0,
                SecretKeyPreview = secretKey?.Substring(0, Math.Min(10, secretKey.Length)) + "...", // Only first 10 chars
                Issuer = issuer,
                Audience = audience,
                Message = "⚠️ This endpoint should only be available in DEBUG mode!"
            });
        }

        [HttpGet("debug-token-status")]
        [AllowAnonymous]
        public async Task<IActionResult> DebugTokenStatus([FromQuery] int userId)
        {
            var refreshTokenRepo = HttpContext.RequestServices.GetRequiredService<IRefreshTokenRepository>();
            
            var allTokens = await refreshTokenRepo.GetAllByUserIdAsync(userId);
            var activeToken = await refreshTokenRepo.GetActiveByUserIdAsync(userId);
            
            return Ok(new
            {
                UserId = userId,
                TotalTokens = allTokens.Count(),
                ActiveToken = activeToken != null ? new {
                    activeToken.RefreshTokenID,
                    activeToken.Token,
                    activeToken.IsRevoked,
                    activeToken.ExpiresAt,
                    activeToken.CreatedAt
                } : null,
                AllTokens = allTokens.Select(t => new {
                    t.RefreshTokenID,
                    TokenPreview = t.Token?.Substring(0, Math.Min(20, t.Token.Length)) + "...",
                    t.IsRevoked,
                    t.ExpiresAt,
                    t.CreatedAt,
                    IsExpired = t.ExpiresAt <= DateTime.UtcNow
                }),
                Message = "⚠️ DEBUG ONLY - This shows token status"
            });
        }
#endif
    }
}

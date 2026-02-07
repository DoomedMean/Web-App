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
            
            // If login requires confirmation, don't set cookies yet
            if (loginResult.RequiresConfirmation)
            {
                return Ok(loginResult);
            }
            
            // Set HttpOnly cookies for tokens
            SetAuthCookies(loginResult.Token, loginResult.RefreshToken);
            
            return Ok(new 
            {
                loginResult.UserID,
                loginResult.UserName,
                loginResult.RoleID,
                loginResult.RoleName,
                loginResult.IsActive,
                loginResult.RequiresConfirmation,
                loginResult.WarningMessage,
                loginResult.LastActiveSessionAt,
                loginResult.LastActiveSessionIp
            });
        }

        [HttpPost("refresh")]
        [AllowAnonymous]
        public async Task<IActionResult> Refresh()
        {
            var refreshToken = Request.Cookies["refreshToken"];
            
            if (string.IsNullOrEmpty(refreshToken))
            {
                return Unauthorized(new { message = "No refresh token provided" });
            }
            
            var ipAddress = HttpContext.Connection.RemoteIpAddress?.ToString();
            var result = await _authService.RefreshTokenAsync(refreshToken, ipAddress);
            
            if (result == null)
            {
                return Unauthorized(new { message = "Invalid or expired refresh token" });
            }

            SetAuthCookies(result.Token, result.RefreshToken);

            return Ok(new 
            {
                result.UserID,
                result.UserName,
                result.RoleID,
                result.RoleName,
                result.IsActive
            });
        }

        [HttpPost("revoke")]
        [AllowAnonymous]
        public async Task<IActionResult> Revoke()
        {
            var refreshToken = Request.Cookies["refreshToken"];
            
            if (!string.IsNullOrEmpty(refreshToken))
            {
                var ipAddress = HttpContext.Connection.RemoteIpAddress?.ToString();
                await _authService.RevokeTokenAsync(refreshToken, ipAddress);
            }
            
            // Clear cookies
            ClearAuthCookies();
            
            return Ok(new { message = "Logged out successfully" });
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
            
            // Clear cookies
            ClearAuthCookies();
            
            return Ok(new { message = "All devices logged out successfully" });
        }
        
        private void SetAuthCookies(string accessToken, string? refreshToken)
        {
            var isDevelopment = Environment.GetEnvironmentVariable("ASPNETCORE_ENVIRONMENT") == "Development";
            var jwtSettings = _configuration.GetSection("JwtSettings");
            var accessTokenExpMinutes = int.Parse(jwtSettings["AccessTokenExpirationMinutes"] ?? "60");
            var refreshTokenExpDays = int.Parse(jwtSettings["RefreshTokenExpirationDays"] ?? "7");
            
            // Detect if running behind a proxy (like ngrok)
            var isSecure = HttpContext.Request.IsHttps || 
                           HttpContext.Request.Headers["X-Forwarded-Proto"].ToString().Equals("https", StringComparison.OrdinalIgnoreCase);
            
            // In development: use Lax (works on HTTP), in production: use None with Secure (for cross-origin)
            var sameSiteMode = isDevelopment ? SameSiteMode.Lax : SameSiteMode.None; // Required for cross-origin with credentials (ngrok scenarios)
            var secureFlag = isDevelopment ? false : isSecure;
            
            // Set access token cookie (matches JWT token expiry)
            Response.Cookies.Append("token", accessToken, new CookieOptions
            {
                HttpOnly = true,
                Secure = secureFlag,
                SameSite = sameSiteMode,
                Expires = DateTimeOffset.UtcNow.AddMinutes(accessTokenExpMinutes),
                Path = "/"
            });
            
            // Set refresh token cookie if provided (matches refresh token expiry)
            if (!string.IsNullOrEmpty(refreshToken))
            {
                Response.Cookies.Append("refreshToken", refreshToken, new CookieOptions
                {
                    HttpOnly = true,
                    Secure = secureFlag,
                    SameSite = sameSiteMode,
                    Expires = DateTimeOffset.UtcNow.AddDays(refreshTokenExpDays),
                    Path = "/"
                });
            }
        }
        
        private void ClearAuthCookies()
        {
            var isDevelopment = Environment.GetEnvironmentVariable("ASPNETCORE_ENVIRONMENT") == "Development";
            
            // Detect if running behind a proxy (like ngrok)
            var isSecure = HttpContext.Request.IsHttps || 
                           HttpContext.Request.Headers["X-Forwarded-Proto"].ToString().Equals("https", StringComparison.OrdinalIgnoreCase);
            
            Response.Cookies.Delete("token", new CookieOptions
            {
                HttpOnly = true,
                //Secure = !isDevelopment,
                //SameSite = SameSiteMode.Lax,
                Secure = isSecure,
                SameSite = SameSiteMode.None, // Match the setting used when cookie was created
                Path = "/"
            });
            
            Response.Cookies.Delete("refreshToken", new CookieOptions
            {
                HttpOnly = true,
                //Secure = !isDevelopment,
                //SameSite = SameSiteMode.Lax,
                Secure = isSecure,
                SameSite = SameSiteMode.None, // Match the setting used when cookie was created
                Path = "/"
            });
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

        /// <summary>
        /// Validate current session and return user info from token
        /// This ensures localStorage userID matches token userID
        /// </summary>
        [HttpGet("validate-session")]
        [Authorize]
        public IActionResult ValidateSession()
        {
            // Extract user info from JWT token claims
            var userIdClaim = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value 
                ?? User.FindFirst("sub")?.Value;
            var userNameClaim = User.FindFirst(System.Security.Claims.ClaimTypes.Name)?.Value 
                ?? User.FindFirst(System.IdentityModel.Tokens.Jwt.JwtRegisteredClaimNames.UniqueName)?.Value;
            var roleIdClaim = User.FindFirst("RoleId")?.Value;
            var roleClaim = User.FindFirst(System.Security.Claims.ClaimTypes.Role)?.Value;
            
            if (!int.TryParse(userIdClaim, out var userId))
            {
                return Unauthorized(new { message = "Invalid token" });
            }
            
            // Return user info from token
            return Ok(new
            {
                userID = userId,
                userName = userNameClaim,
                roleID = int.TryParse(roleIdClaim, out var roleId) ? roleId : 0,
                roleName = roleClaim,
                isActive = true,
                message = "Session valid"
            });
        }
    }
}

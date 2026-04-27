using JC.Server.Modules.Auths;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace JC.Server.Controllers.Store
{
    [ApiController]
    [Route("api/store/[controller]")]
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
        public async Task<IActionResult> Login([FromBody] StoreLoginRequestDto dto)
        {
            var ipAddress = HttpContext.Connection.RemoteIpAddress?.ToString();
            var deviceId = Request.Headers["X-Device-Id"].FirstOrDefault();
            var deviceName = Request.Headers["X-Device-Name"].FirstOrDefault();
            var userAgent = Request.Headers["User-Agent"].FirstOrDefault();

            var loginResult = await _authService.StoreLoginAsync(dto, ipAddress, deviceId, deviceName, userAgent);
            if (loginResult == null)
            {
                return string.IsNullOrWhiteSpace(dto.Email?.Trim()) ?
                    Unauthorized(new { message = "Invalid username or password" }) :
                    Unauthorized(new { message = "Email not found" });
            }

            //if (!loginResult.IsActive) return Forbid();
            if (!loginResult.IsActive)
            {
                return StatusCode(StatusCodes.Status403Forbidden, new { message = "Account is inactive. Please contact support." });
            }

            // Set HttpOnly cookies for tokens
            SetAuthCookies(loginResult.Token, loginResult.RefreshToken);

            return Ok(new
            {
                loginResult.StoreCustomerID,
                loginResult.StoreCustomerName,
                loginResult.Email,
                loginResult.ProfilePictureUrl,
                loginResult.Token,
                loginResult.RefreshToken
            });
        }

        [HttpPost("check-email")]
        public async Task<IActionResult> LoginEmail([FromBody] string Email)
        {
            var ipAddress = HttpContext.Connection.RemoteIpAddress?.ToString();
            var deviceId = Request.Headers["X-Device-Id"].FirstOrDefault();
            var deviceName = Request.Headers["X-Device-Name"].FirstOrDefault();
            var userAgent = Request.Headers["User-Agent"].FirstOrDefault();

            StoreLoginRequestDto dto = new StoreLoginRequestDto
            (
                UserName: null,
                Password: null,
                Email: Email
            );

            var loginResult = await _authService.StoreLoginAsync(dto, ipAddress, deviceId, deviceName, userAgent);
            if (loginResult == null)
            {
                return Unauthorized(new { message = "Email not found" });
            }

            //if (!loginResult.IsActive) return Forbid();
            if (!loginResult.IsActive)
            {
                return StatusCode(StatusCodes.Status403Forbidden, new { message = "Account is inactive. Please contact support." });
            }

            // Set HttpOnly cookies for tokens
            SetAuthCookies(loginResult.Token, loginResult.RefreshToken);

            return Ok(new
            {
                loginResult.StoreCustomerID,
                loginResult.StoreCustomerName,
                loginResult.Email,
                loginResult.ProfilePictureUrl,
                loginResult.Token,
                loginResult.RefreshToken
            });
        }

        [HttpPost("refresh")]
        public async Task<IActionResult> Refresh()
        {
            var refreshToken = Request.Cookies["refreshToken"];

            if (string.IsNullOrEmpty(refreshToken))
            {
                return Unauthorized(new { message = "No refresh token provided" });
            }

            var ipAddress = HttpContext.Connection.RemoteIpAddress?.ToString();
            var deviceId = Request.Headers["X-Device-Id"].FirstOrDefault();
            var result = await _authService.StoreRefreshTokenAsync(refreshToken, ipAddress, deviceId);

            if (result == null)
            {
                return Unauthorized(new { message = "Invalid or expired refresh token" });
            }

            SetAuthCookies(result.Token, result.RefreshToken);

            return Ok(new 
            {
                result.StoreCustomerID,
                result.StoreCustomerName,
                result.Email,
                result.ProfilePictureUrl
            });
        }

        [HttpPost("revoke")]
        public async Task<IActionResult> Revoke()
        {
            var refreshToken = Request.Cookies["refreshToken"];

            if (!string.IsNullOrEmpty(refreshToken))
            {
                await _authService.RevokeStoreTokenAsync(refreshToken, "USER_LOGOUT");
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
            var accessTokenExpMinutes = int.Parse(jwtSettings["AccessTokenExpirationMinutes"] ?? "15");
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

            // In development: use Lax (works on HTTP), in production: use None with Secure (for cross-origin)
            var sameSiteMode = isDevelopment ? SameSiteMode.Lax : SameSiteMode.None;
            var secureFlag = isDevelopment ? false : isSecure;

            Response.Cookies.Delete("token", new CookieOptions
            {
                HttpOnly = true,
                Secure = secureFlag,
                SameSite = sameSiteMode, // Must match the setting used when cookie was created
                Path = "/"
            });

            Response.Cookies.Delete("refreshToken", new CookieOptions
            {
                HttpOnly = true,
                Secure = secureFlag,
                SameSite = sameSiteMode, // Must match the setting used when cookie was created
                Path = "/"
            });
        }

#if DEBUG
        [HttpPost("dev-login")]
        public async Task<IActionResult> DevLogin([FromBody] DevLoginRequest? request)
        {
            // MULTI-LAYER SECURITY CHECKS

            // 1. Runtime Environment Check (not just compile-time)
            var environment = Environment.GetEnvironmentVariable("ASPNETCORE_ENVIRONMENT");
            if (environment != "Development")
            {
                return NotFound(); // Return 404 to hide endpoint existence
            }
            
            // 2. Check if dev login is enabled in config
            var devLoginEnabled = _configuration.GetValue<bool>("DevLogin:Enabled", false);
            if (!devLoginEnabled)
            {
                return NotFound();
            }
            
            // 3. IP Whitelist - Only allow localhost
            var ipAddress = HttpContext.Connection.RemoteIpAddress?.ToString();
            var allowedIps = new[] { "127.0.0.1", "::1", "localhost" };
            
            if (!allowedIps.Any(allowed => ipAddress?.Contains(allowed) == true))
            {
                // Log suspicious access attempt
                return Forbid(); // Don't reveal why it failed
            }
            
            // 4. Require secret key from config
            var requiredSecret = _configuration["DevLogin:Secret"];
            if (string.IsNullOrEmpty(requiredSecret) || request?.Secret != requiredSecret)
            {
                return Unauthorized(new { message = "Invalid dev login secret" });
            }
            
            // All security checks passed - proceed with dev login
            var devUsername = _configuration["DevLogin:Username"];
            var devPassword = _configuration["DevLogin:Password"];
            
            var loginDto = new LoginRequestDto
            (
                userName: devUsername ?? string.Empty,
                password: devPassword ?? string.Empty,
                forceLogin: false
            );

            var deviceId = Request.Headers["X-Device-Id"].FirstOrDefault();
            var loginResult = await _authService.LoginAsync(loginDto, ipAddress, deviceId);
            
            if (loginResult == null) return Unauthorized(new { message = "Dev login failed" });
            if (!loginResult.IsActive) return Forbid();
            
            // Set HttpOnly cookies for tokens
            SetAuthCookies(loginResult.Token, loginResult.RefreshToken);
            
            return Ok(new 
            {
                loginResult.UserID,
                loginResult.UserName,
                loginResult.RoleID,
                loginResult.RoleName,
                loginResult.IsActive,
                Message = "⚠️ Dev login successful - This endpoint should only be available in DEBUG mode!"
            });
        }
        
        public class DevLoginRequest
        {
            public string? Secret { get; set; }
        }
#endif

#if DEBUG

[HttpGet("check-config")]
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
                    TokenPreview = string.IsNullOrEmpty(t.Token) 
                        ? "[No Token]" 
                        : t.Token.Length <= 20 
                            ? t.Token 
                            : t.Token.Substring(0, 20) + "...",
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

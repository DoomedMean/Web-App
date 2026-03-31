using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;

namespace JC.Server.Services
{
    public class JwtTokenService : IJwtTokenService
    {
        private readonly IConfiguration _configuration;

        public JwtTokenService(IConfiguration configuration)
        {
            _configuration = configuration;
        }

        public string GenerateAccessToken(int userId, string userName, int roleId, string roleName, string? refreshTokenId = null, string? ipAddress = null, string? deviceId = null)
        {
            var jwtSettings = _configuration.GetSection("JwtSettings");
            
            // Read secret key from environment variable first, then fallback to appsettings
            var secretKey = _configuration["SecretKey"];
            if (string.IsNullOrWhiteSpace(secretKey))
            {
                secretKey = jwtSettings["SecretKey"];
            }
            
            var issuer = jwtSettings["Issuer"];
            var audience = jwtSettings["Audience"];
            var expirationMinutes = int.Parse(jwtSettings["AccessTokenExpirationMinutes"] ?? "15");

            // Validate secret key before using it
            if (string.IsNullOrWhiteSpace(secretKey))
            {
                throw new InvalidOperationException(
                    "JWT SecretKey is not configured! " +
                    "Please set it in appsettings.json or as an environment variable 'SecretKey'.");
            }

            var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secretKey));
            var credentials = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

            var claims = new List<Claim>
            {
                new Claim(JwtRegisteredClaimNames.Sub, userId.ToString()),
                new Claim(ClaimTypes.NameIdentifier, userId.ToString()),
                new Claim(JwtRegisteredClaimNames.UniqueName, userName),
                new Claim(ClaimTypes.Name, userName),
                new Claim(ClaimTypes.Role, roleName),
                new Claim("RoleId", roleId.ToString()),
                new Claim(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString()),
                new Claim(JwtRegisteredClaimNames.Iat, DateTimeOffset.UtcNow.ToUnixTimeSeconds().ToString())
            };

            // Add refresh token ID to claims for validation
            if (!string.IsNullOrEmpty(refreshTokenId))
            {
                claims.Add(new Claim("rtid", refreshTokenId));
            }

            // Add device ID for device-based session management
            if (!string.IsNullOrEmpty(deviceId))
            {
                claims.Add(new Claim("device_id", deviceId));
            }

            // Add IP address for security tracking and logging
            if (!string.IsNullOrEmpty(ipAddress))
            {
                claims.Add(new Claim("ip", ipAddress));
            }

            var token = new JwtSecurityToken(
                issuer: issuer,
                audience: audience,
                claims: claims,
                expires: DateTime.UtcNow.AddMinutes(expirationMinutes),
                signingCredentials: credentials
            );

            return new JwtSecurityTokenHandler().WriteToken(token);
        }

        public string GenerateRefreshToken()
        {
            var randomNumber = new byte[64];
            using var rng = RandomNumberGenerator.Create();
            rng.GetBytes(randomNumber);
            return Convert.ToBase64String(randomNumber);
        }

        public ClaimsPrincipal? GetPrincipalFromExpiredToken(string token)
        {
            var jwtSettings = _configuration.GetSection("JwtSettings");
            
            // Read secret key from environment variable first, then fallback to appsettings
            var secretKey = _configuration["SecretKey"];
            if (string.IsNullOrWhiteSpace(secretKey))
            {
                secretKey = jwtSettings["SecretKey"];
            }

            // Validate secret key before using it
            if (string.IsNullOrWhiteSpace(secretKey))
            {
                throw new InvalidOperationException(
                    "JWT SecretKey is not configured! " +
                    "Please set it in appsettings.json or as an environment variable 'SecretKey'.");
            }

            var tokenValidationParameters = new TokenValidationParameters
            {
                ValidateIssuer = true,
                ValidateAudience = true,
                ValidateLifetime = false,
                ValidateIssuerSigningKey = true,
                ValidIssuer = jwtSettings["Issuer"],
                ValidAudience = jwtSettings["Audience"],
                IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secretKey))
            };

            var tokenHandler = new JwtSecurityTokenHandler();
            try
            {
                var principal = tokenHandler.ValidateToken(token, tokenValidationParameters, out SecurityToken securityToken);
                if (securityToken is not JwtSecurityToken jwtSecurityToken ||
                    !jwtSecurityToken.Header.Alg.Equals(SecurityAlgorithms.HmacSha256, StringComparison.InvariantCultureIgnoreCase))
                {
                    return null;
                }
                return principal;
            }
            catch
            {
                return null;
            }
        }

        public string GenerateAccessToken(Guid userId, string userName, int roleId, string roleName, string? refreshTokenId = null, string? ipAddress = null, string? deviceId = null)
        {
            var jwtSettings = _configuration.GetSection("JwtSettings");

            // Read secret key from environment variable first, then fallback to appsettings
            var secretKey = _configuration["SecretKey"];
            if (string.IsNullOrWhiteSpace(secretKey))
            {
                secretKey = jwtSettings["SecretKey"];
            }

            var issuer = jwtSettings["Issuer"];
            var audience = jwtSettings["Audience"];
            var expirationMinutes = int.Parse(jwtSettings["AccessTokenExpirationMinutes"] ?? "15");

            // Validate secret key before using it
            if (string.IsNullOrWhiteSpace(secretKey))
            {
                throw new InvalidOperationException(
                    "JWT SecretKey is not configured! " +
                    "Please set it in appsettings.json or as an environment variable 'SecretKey'.");
            }

            var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secretKey));
            var credentials = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

            var claims = new List<Claim>
            {
                new Claim(JwtRegisteredClaimNames.Sub, userId.ToString()),
                new Claim(ClaimTypes.NameIdentifier, userId.ToString()),
                new Claim(JwtRegisteredClaimNames.UniqueName, userName),
                new Claim(ClaimTypes.Name, userName),
                new Claim(ClaimTypes.Role, roleName),
                new Claim("RoleId", roleId.ToString()),
                new Claim(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString()),
                new Claim(JwtRegisteredClaimNames.Iat, DateTimeOffset.UtcNow.ToUnixTimeSeconds().ToString())
            };

            // Add refresh token ID to claims for validation
            if (!string.IsNullOrEmpty(refreshTokenId))
            {
                claims.Add(new Claim("rtid", refreshTokenId));
            }

            // Add device ID for device-based session management
            if (!string.IsNullOrEmpty(deviceId))
            {
                claims.Add(new Claim("device_id", deviceId));
            }

            // Add IP address for security tracking and logging
            if (!string.IsNullOrEmpty(ipAddress))
            {
                claims.Add(new Claim("ip", ipAddress));
            }

            var token = new JwtSecurityToken(
                issuer: issuer,
                audience: audience,
                claims: claims,
                expires: DateTime.UtcNow.AddMinutes(expirationMinutes),
                signingCredentials: credentials
            );

            return new JwtSecurityTokenHandler().WriteToken(token);
        }

    }
}

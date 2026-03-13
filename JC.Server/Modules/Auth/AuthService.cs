using System.Security.Cryptography;
using System.Text;
using JC.Server.Models;
using JC.Server.Services;
using Konscious.Security.Cryptography;

namespace JC.Server.Modules.Auths
{
    public class AuthService : IAuthService
    {
        private readonly IAuthRepository _repo;
        private readonly IJwtTokenService _jwtTokenService;
        private readonly IRefreshTokenRepository _refreshTokenRepo;
        private readonly IConfiguration _configuration;

        public AuthService(
            IAuthRepository repo, 
            IJwtTokenService jwtTokenService,
            IRefreshTokenRepository refreshTokenRepo,
            IConfiguration configuration)
        {
            _repo = repo;
            _jwtTokenService = jwtTokenService;
            _refreshTokenRepo = refreshTokenRepo;
            _configuration = configuration;
        }

        public async Task<LoginResponseDto?> LoginAsync(LoginRequestDto dto, string? ipAddress, string? deviceId = null)
        {
            var user = await _repo.GetByNameAsync(dto.userName);
            if (user == null || !VerifyPassword(user.Password, dto.password))
            {
                return null;
            }

            // Check if user has active session on another device
            // Changed from IP-based to device-based check
            var activeToken = await _refreshTokenRepo.GetActiveByUserIdAsync(user.UserID);

            if (activeToken != null && !dto.forceLogin)
            {
                // If the device is the same, allow login without confirmation
                if (!string.IsNullOrEmpty(deviceId) && activeToken.DeviceId == deviceId)
                {
                    // Same device, revoke old token and continue login
                    await _refreshTokenRepo.RevokeAllActiveTokensForUserAsync(
                        user.UserID, ipAddress, null, "SAME_DEVICE_LOGIN"
                    );
                }
                else
                {
                    // Different device - requires confirmation
                    return new LoginResponseDto
                    {
                        UserID = user.UserID,
                        UserName = user.UserName,
                        RoleID = user.RoleID,
                        RoleName = user.Role.RoleName ?? string.Empty,
                        IsActive = user.isActive,
                        Token = string.Empty,  // Don't send token yet
                        RefreshToken = null,
                        RequiresConfirmation = true,
                        WarningMessage = "You're already logged in on another device. Logging in here will log you out on other device. Continue?",
                        LastActiveSessionAt = activeToken.CreatedAt,
                        LastActiveSessionIp = activeToken.CreatedByIp
                    };
                }
            }

            // Generate refresh token first
            var refreshTokenString = _jwtTokenService.GenerateRefreshToken();
            
            // Get expiration days from config
            var jwtSettings = _configuration.GetSection("JwtSettings");
            var refreshTokenExpirationDays = int.Parse(jwtSettings["RefreshTokenExpirationDays"] ?? "7");

            // Create refresh token entity
            var refreshToken = new RefreshToken
            {
                UserID = user.UserID,
                Token = refreshTokenString,
                ExpiresAt = DateTime.UtcNow.AddDays(refreshTokenExpirationDays),
                CreatedAt = DateTime.UtcNow,
                CreatedByIp = ipAddress,
                DeviceId = deviceId,
                IsRevoked = false
            };

            // CRITICAL: Revoke ALL old tokens and mark them as replaced by new token
            // This ensures single device login policy
            await _refreshTokenRepo.RevokeAllActiveTokensForUserAsync(
                        user.UserID, ipAddress, refreshTokenString, "NEW_LOGIN"
                        );

            // Save new refresh token AFTER revoking all old ones
            await _refreshTokenRepo.AddAsync(refreshToken);

            // Generate access token WITH refresh token ID embedded
            var accessToken = _jwtTokenService.GenerateAccessToken(
                user.UserID,
                user.UserName,
                user.RoleID,
                user.Role?.RoleName ?? "User",
                refreshToken.Token, // Pass refresh token string as ID
                ipAddress, // Pass IP address for tracking
                deviceId // Pass device ID for device-based session
            );

            return new LoginResponseDto
            {
                UserID = user.UserID,
                UserName = user.UserName,
                RoleID = user.RoleID,
                RoleName = user.Role?.RoleName ?? "User",
                IsActive = user.isActive,
                Token = accessToken,
                RefreshToken = refreshTokenString,
                RequiresConfirmation = false,
                WarningMessage = null
            };
        }

        public async Task<LoginResponseDto?> RefreshTokenAsync(string refreshToken, string? ipAddress, string? deviceId = null)
        {
            // Get refresh token from database
            var token = await _refreshTokenRepo.GetByTokenAsync(refreshToken);

            // Validate refresh token
            if (token == null || token.IsRevoked)
            {
                return null;
            }

            // Get user
            var user = token.User ?? await _repo.GetByIdAsync(token.UserID);
            if (user == null || !user.isActive)
            {
                return null;
            }

            // Generate new refresh token (rotation)
            var newRefreshTokenString = _jwtTokenService.GenerateRefreshToken();
            
            // Get expiration days from config
            var jwtSettings = _configuration.GetSection("JwtSettings");
            var refreshTokenExpirationDays = int.Parse(jwtSettings["RefreshTokenExpirationDays"] ?? "7");

            // Create new refresh token
            var newRefreshToken = new RefreshToken
            {
                UserID = user.UserID,
                Token = newRefreshTokenString,
                ExpiresAt = DateTime.UtcNow.AddDays(refreshTokenExpirationDays),
                CreatedAt = DateTime.UtcNow,
                CreatedByIp = ipAddress,
                DeviceId = deviceId ?? token.DeviceId, // Use existing deviceId if not provided
                IsRevoked = false
            };

            // Revoke old refresh token and replace with new one
            token.IsRevoked = true;
            token.RevokedAt = DateTime.UtcNow;
            token.RevokedByIp = ipAddress;
            token.ReplacedByToken = newRefreshTokenString;
            token.RevokedReason = "ROTATION";
            await _refreshTokenRepo.UpdateAsync(token);

            // Save new refresh token
            await _refreshTokenRepo.AddAsync(newRefreshToken);

            // Generate new access token WITH new refresh token ID embedded
            var newAccessToken = _jwtTokenService.GenerateAccessToken(
                user.UserID,
                user.UserName,
                user.RoleID,
                user.Role?.RoleName ?? "User",
                newRefreshToken.Token, // Link access token to new refresh token
                ipAddress, // Pass IP address for tracking
                newRefreshToken.DeviceId // Pass device ID
            );

            return new LoginResponseDto
            {
                UserID = user.UserID,
                UserName = user.UserName,
                RoleID = user.RoleID,
                RoleName = user.Role?.RoleName ?? "User",
                IsActive = user.isActive,
                Token = newAccessToken,
                RefreshToken = newRefreshTokenString
            };
        }

        public async Task RevokeTokenAsync(string refreshToken, string? ipAddress)
        {
            await _refreshTokenRepo.RevokeAsync(refreshToken, ipAddress);
        }

        // Verifies a stored hash in the format: iterations.memoryKB.degree.salt.key
        private static bool VerifyPassword(string hashedPassword, string password)
        {
            if (string.IsNullOrWhiteSpace(hashedPassword)) return false;

            var parts = hashedPassword.Split('.');
            if (parts.Length != 5) return false;

            if (!int.TryParse(parts[0], out var iterations)) return false;
            if (!int.TryParse(parts[1], out var memoryKB)) return false;
            if (!int.TryParse(parts[2], out var degree)) return false;

            var salt = Convert.FromBase64String(parts[3]);
            var key = Convert.FromBase64String(parts[4]);

            var argon = new Argon2id(Encoding.UTF8.GetBytes(password))
            {
                Salt = salt,
                DegreeOfParallelism = degree,
                Iterations = iterations,
                MemorySize = memoryKB
            };

            var attempted = argon.GetBytes(key.Length);

            return CryptographicOperations.FixedTimeEquals(attempted, key);
        }
    }
}

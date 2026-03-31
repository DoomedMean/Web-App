using System.Security.Claims;

namespace JC.Server.Services
{
    public interface IJwtTokenService
    {
        string GenerateAccessToken(int userId, string userName, int roleId, string roleName, string? refreshTokenId = null, string? ipAddress = null, string? deviceId = null);
        string GenerateRefreshToken();
        ClaimsPrincipal? GetPrincipalFromExpiredToken(string token);

        #region Store Account
        string GenerateAccessToken(Guid userId, string userName, int roleId, string roleName, string? refreshTokenId = null, string? ipAddress = null, string? deviceId = null);
        #endregion
    }
}

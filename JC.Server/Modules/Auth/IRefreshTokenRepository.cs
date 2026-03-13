using JC.Server.Models;

namespace JC.Server.Modules.Auths
{
    public interface IRefreshTokenRepository
    {
        Task<RefreshToken?> GetByTokenAsync(string token);
        Task<RefreshToken?> GetActiveByUserIdAsync(int userId);
        Task<RefreshToken?> GetActiveByUserIdAndDeviceIdAsync(int userId, string deviceId);
        Task<IEnumerable<RefreshToken>> GetAllByUserIdAsync(int userId);
        Task AddAsync(RefreshToken refreshToken);
        Task UpdateAsync(RefreshToken refreshToken);
        Task RevokeAsync(string token, string? revokedByIp = null);
        Task RevokeAllByUserIdAsync(int userId, string? revokedByIp = null, string? replacedByToken = null, string? revokedReason = null);
        Task RevokeAllActiveTokensForUserAsync(int userId, string? revokedByIp = null, string? replacedByToken = null, string? revokedReason= null);
        Task DeleteExpiredTokensAsync();
    }
}

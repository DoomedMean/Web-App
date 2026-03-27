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

        // Store Refresh Token methods (multi-device support)
        Task<StoreRefreshToken?> GetStoreTokenByTokenAsync(string token);
        Task<IEnumerable<StoreRefreshToken>> GetActiveStoreTokensByCustomerIdAsync(int storeCustomerId);
        Task AddStoreTokenAsync(StoreRefreshToken refreshToken);
        Task UpdateStoreTokenAsync(StoreRefreshToken refreshToken);
        Task RevokeStoreTokenAsync(string token, string? revokedReason = null);
        Task DeleteExpiredStoreTokensAsync();
    }
}

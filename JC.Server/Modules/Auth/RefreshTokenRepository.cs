using JC.Server.Data;
using JC.Server.Models;
using Microsoft.EntityFrameworkCore;

namespace JC.Server.Modules.Auths
{
    public class RefreshTokenRepository : IRefreshTokenRepository
    {
        private readonly AppDbContext _context;

        public RefreshTokenRepository(AppDbContext context)
        {
            _context = context;
        }

        public async Task<RefreshToken?> GetByTokenAsync(string token)
        {
            return await _context.RefreshTokens
                .Include(rt => rt.User)
                .FirstOrDefaultAsync(rt => rt.Token == token);
        }

        public async Task<RefreshToken?> GetActiveByUserIdAsync(int userId)
        {
            return await _context.RefreshTokens
                .Where(rt => rt.UserID == userId && !rt.IsRevoked && rt.ExpiresAt > DateTime.UtcNow)
                .OrderByDescending(rt => rt.CreatedAt)
                .FirstOrDefaultAsync();
        }

        public async Task<RefreshToken?> GetActiveByUserIdAndDeviceIdAsync(int userId, string deviceId)
        {
            return await _context.RefreshTokens
                .Where(rt => rt.UserID == userId && rt.DeviceId == deviceId && !rt.IsRevoked && rt.ExpiresAt > DateTime.UtcNow)
                .OrderByDescending(rt => rt.CreatedAt)
                .FirstOrDefaultAsync();
        }

        public async Task<IEnumerable<RefreshToken>> GetAllByUserIdAsync(int userId)
        {
            return await _context.RefreshTokens
                .Where(rt => rt.UserID == userId)
                .OrderByDescending(rt => rt.CreatedAt)
                .ToListAsync();
        }

        public async Task AddAsync(RefreshToken refreshToken)
        {
            await _context.RefreshTokens.AddAsync(refreshToken);
            await _context.SaveChangesAsync();
        }

        public async Task UpdateAsync(RefreshToken refreshToken)
        {
            _context.RefreshTokens.Update(refreshToken);
            await _context.SaveChangesAsync();
        }

        public async Task RevokeAsync(string token, string? revokedByIp = null)
        {
            var refreshToken = await GetByTokenAsync(token);
            if (refreshToken != null && !refreshToken.IsRevoked)
            {
                refreshToken.IsRevoked = true;
                refreshToken.RevokedAt = DateTime.UtcNow;
                refreshToken.RevokedByIp = revokedByIp;
                await UpdateAsync(refreshToken);
            }
        }

        public async Task RevokeAllByUserIdAsync(int userId, string? revokedByIp = null, string? replacedByToken = null, string? revokedReason = null)
        {
            var tokens = await _context.RefreshTokens
                .Where(rt => rt.UserID == userId && !rt.IsRevoked)
                .ToListAsync();

            foreach (var token in tokens)
            {
                token.IsRevoked = true;
                token.RevokedAt = DateTime.UtcNow;
                token.RevokedByIp = revokedByIp;
                token.RevokedReason = revokedReason;
                
                // Mark that this token was replaced by new token (for force login tracking)
                if (!string.IsNullOrEmpty(replacedByToken))
                {
                    token.ReplacedByToken = replacedByToken;
                }
            }

            await _context.SaveChangesAsync();
        }

        public async Task RevokeAllActiveTokensForUserAsync(int userId, string? revokedByIp = null, string? replacedByToken = null, string? revokedReason = null)
        {
            // Revokes all active (non-revoked) tokens and optionally marks them as replaced
            await RevokeAllByUserIdAsync(userId, revokedByIp, replacedByToken, revokedReason);
        }

        public async Task DeleteExpiredTokensAsync()
        {
            var cutoffDate = DateTime.UtcNow.AddDays(-30); // 30 hari yang lalu
            
            var tokensToDelete = await _context.RefreshTokens
                .Where(rt => 
                    // Hapus jika expired
                    rt.ExpiresAt < DateTime.UtcNow ||
                    // Atau jika revoked dan sudah lebih dari 30 hari
                    (rt.IsRevoked && rt.RevokedAt != null && rt.RevokedAt < cutoffDate)
                )
                .ToListAsync();

            if (tokensToDelete.Count > 0)
            {
                _context.RefreshTokens.RemoveRange(tokensToDelete);
                await _context.SaveChangesAsync();
            }
        }
    }
}

using JC.Server.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace JC.Server.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Admin")] // Hanya admin yang bisa akses
public class SystemHealthController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly ILogger<SystemHealthController> _logger;

    public SystemHealthController(AppDbContext context, ILogger<SystemHealthController> logger)
    {
        _context = context;
        _logger = logger;
    }

    [HttpGet("refresh-token-stats")]
    public async Task<IActionResult> GetRefreshTokenStats()
    {
        try
        {
            // 1. Basic counts
            var totalRows = await _context.RefreshTokens.CountAsync();
            var activeTokens = await _context.RefreshTokens
                .CountAsync(rt => !rt.IsRevoked && rt.ExpiresAt > DateTime.UtcNow);
            var revokedTokens = await _context.RefreshTokens.CountAsync(rt => rt.IsRevoked);
            var expiredTokens = await _context.RefreshTokens
                .CountAsync(rt => !rt.IsRevoked && rt.ExpiresAt <= DateTime.UtcNow);

            // 2. IDENTITY statistics
            var maxId = await _context.RefreshTokens
                .OrderByDescending(rt => rt.RefreshTokenID)
                .Select(rt => rt.RefreshTokenID)
                .FirstOrDefaultAsync();

            var identityGap = maxId - totalRows;
            var identityUsagePercent = (maxId / (double)int.MaxValue) * 100;

            // 3. Growth rate (last 7 days)
            var sevenDaysAgo = DateTime.UtcNow.AddDays(-7);
            var rowsLast7Days = await _context.RefreshTokens
                .CountAsync(rt => rt.CreatedAt >= sevenDaysAgo);
            var avgRowsPerDay = rowsLast7Days / 7.0;

            // 4. Estimate time to INT limit
            var remainingCapacity = int.MaxValue - maxId;
            var daysToLimit = avgRowsPerDay > 0 
                ? remainingCapacity / avgRowsPerDay 
                : double.MaxValue;

            // 5. Storage size estimate
            var avgRowSize = 
                4 +   // RefreshTokenID
                4 +   // UserID
                250 + // Token (avg)
                24 +  // DateTime fields (3 × 8)
                1 +   // IsRevoked
                50 +  // IP addresses (avg)
                250 + // ReplacedByToken (avg)
                16;   // Overhead

            var estimatedSizeMB = (totalRows * avgRowSize) / (1024.0 * 1024.0);

            return Ok(new
            {
                Summary = new
                {
                    TotalRows = totalRows,
                    ActiveTokens = activeTokens,
                    RevokedTokens = revokedTokens,
                    ExpiredTokens = expiredTokens
                },
                Identity = new
                {
                    MaxID = maxId,
                    IdentityLimit = int.MaxValue,
                    IdentityUsagePercent = Math.Round(identityUsagePercent, 4),
                    IdentityGap = identityGap,
                    RemainingCapacity = remainingCapacity,
                    Status = GetIdentityStatus(identityUsagePercent)
                },
                Growth = new
                {
                    RowsLast7Days = rowsLast7Days,
                    AvgRowsPerDay = Math.Round(avgRowsPerDay, 2),
                    EstimatedDaysToLimit = daysToLimit > 36500 
                        ? "100+ years" 
                        : $"{Math.Round(daysToLimit, 0)} days ({Math.Round(daysToLimit / 365, 1)} years)"
                },
                Storage = new
                {
                    EstimatedSizeMB = Math.Round(estimatedSizeMB, 2),
                    AvgRowSizeBytes = avgRowSize
                },
                Recommendations = GetRecommendations(identityUsagePercent, identityGap, daysToLimit)
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting refresh token statistics");
            return StatusCode(500, new { message = "Failed to get statistics" });
        }
    }

    [HttpPost("reseed-identity")]
    public async Task<IActionResult> ReseedIdentity()
    {
        try
        {
            var maxId = await _context.RefreshTokens
                .OrderByDescending(rt => rt.RefreshTokenID)
                .Select(rt => rt.RefreshTokenID)
                .FirstOrDefaultAsync();

            if (maxId == 0) maxId = 1;

            await _context.Database.ExecuteSqlRawAsync(
                $"DBCC CHECKIDENT ('RefreshToken', RESEED, {0})", maxId);

            _logger.LogWarning("IDENTITY manually reseeded to {NewSeed} by admin", maxId + 1);

            return Ok(new
            {
                message = "IDENTITY reseeded successfully",
                newSeed = maxId + 1,
                timestamp = DateTime.UtcNow
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error reseeding IDENTITY");
            return StatusCode(500, new { message = "Failed to reseed IDENTITY" });
        }
    }

    private static string GetIdentityStatus(double usagePercent)
    {
        return usagePercent switch
        {
            < 1 => "? Excellent",
            < 10 => "? Good",
            < 50 => "?? Monitor",
            < 80 => "?? Warning",
            _ => "?? Critical"
        };
    }

    private static List<string> GetRecommendations(
        double identityUsagePercent, 
        int identityGap, 
        double daysToLimit)
    {
        var recommendations = new List<string>();

        if (identityUsagePercent > 50)
        {
            recommendations.Add("?? Consider migrating to BIGINT");
        }

        if (identityGap > 1_000_000)
        {
            recommendations.Add("?? Large IDENTITY gap detected. Run DBCC CHECKIDENT to reseed.");
        }

        if (daysToLimit < 365)
        {
            recommendations.Add("?? IDENTITY limit will be reached within a year! Urgent action required.");
        }
        else if (daysToLimit < 3650)
        {
            recommendations.Add("?? Plan migration to BIGINT within next few years");
        }

        if (recommendations.Count == 0)
        {
            recommendations.Add("? Everything looks good! No action needed.");
        }

        return recommendations;
    }
}

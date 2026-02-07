using JC.Server.Data;
using Microsoft.EntityFrameworkCore;

namespace JC.Server.Services;

/// <summary>
/// Service untuk maintenance database, termasuk IDENTITY reseed
/// </summary>
public class DatabaseMaintenanceService : BackgroundService
{
    private readonly IServiceScopeFactory _scopeFactory;
    private readonly ILogger<DatabaseMaintenanceService> _logger;
    private readonly TimeSpan _maintenanceInterval = TimeSpan.FromDays(7); // Weekly maintenance

    public DatabaseMaintenanceService(
        IServiceScopeFactory scopeFactory,
        ILogger<DatabaseMaintenanceService> logger)
    {
        _scopeFactory = scopeFactory;
        _logger = logger;
    }

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        _logger.LogInformation("Database Maintenance Service started");

        // Wait 1 hour after startup before first maintenance
        await Task.Delay(TimeSpan.FromHours(1), stoppingToken);

        while (!stoppingToken.IsCancellationRequested)
        {
            try
            {
                await PerformMaintenanceAsync();
                
                // Wait 7 days before next maintenance
                await Task.Delay(_maintenanceInterval, stoppingToken);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error during database maintenance");
                
                // Wait 1 day if error, then retry
                await Task.Delay(TimeSpan.FromDays(1), stoppingToken);
            }
        }

        _logger.LogInformation("Database Maintenance Service stopped");
    }

    private async Task PerformMaintenanceAsync()
    {
        using var scope = _scopeFactory.CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<AppDbContext>();

        _logger.LogInformation("Starting database maintenance...");

        try
        {
            // 1. Get current statistics
            var stats = await GetTableStatisticsAsync(context);
            _logger.LogInformation(
                "RefreshToken table stats - Total rows: {TotalRows}, Max ID: {MaxId}, Identity gap: {Gap}",
                stats.TotalRows, stats.MaxId, stats.Gap);

            // 2. Reseed IDENTITY jika gap terlalu besar (>1 million)
            if (stats.Gap > 1_000_000)
            {
                _logger.LogWarning("Large IDENTITY gap detected ({Gap}). Reseeding...", stats.Gap);
                await ReseedIdentityAsync(context);
            }

            // 3. Update statistics (untuk query optimization)
            await UpdateStatisticsAsync(context);

            // 4. Rebuild indexes jika fragmentasi tinggi
            await RebuildIndexesIfNeededAsync(context);

            _logger.LogInformation("Database maintenance completed successfully");
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to perform database maintenance");
            throw;
        }
    }

    private async Task<(int TotalRows, int MaxId, int Gap)> GetTableStatisticsAsync(AppDbContext context)
    {
        var totalRows = await context.RefreshTokens.CountAsync();
        
        var maxId = await context.RefreshTokens
            .OrderByDescending(rt => rt.RefreshTokenID)
            .Select(rt => rt.RefreshTokenID)
            .FirstOrDefaultAsync();

        var gap = maxId - totalRows;

        return (totalRows, maxId, gap);
    }

    private async Task ReseedIdentityAsync(AppDbContext context)
    {
        // Get max ID yang masih ada di table
        var maxId = await context.RefreshTokens
            .OrderByDescending(rt => rt.RefreshTokenID)
            .Select(rt => rt.RefreshTokenID)
            .FirstOrDefaultAsync();

        if (maxId == 0)
        {
            maxId = 1; // Reset ke 1 jika table kosong
        }

        // Reseed IDENTITY ke max ID + 1
        await context.Database.ExecuteSqlRawAsync(
            $"DBCC CHECKIDENT ('RefreshToken', RESEED, {0})", maxId);

        _logger.LogInformation("IDENTITY reseeded to {NewSeed}", maxId + 1);
    }

    private async Task UpdateStatisticsAsync(AppDbContext context)
    {
        await context.Database.ExecuteSqlRawAsync(
            "UPDATE STATISTICS RefreshToken WITH FULLSCAN");
        
        _logger.LogInformation("Table statistics updated");
    }

    private async Task RebuildIndexesIfNeededAsync(AppDbContext context)
    {
        // Check index fragmentation
        var fragmentationQuery = @"
            SELECT 
                i.name AS IndexName,
                ps.avg_fragmentation_in_percent AS Fragmentation
            FROM sys.dm_db_index_physical_stats(
                DB_ID(), 
                OBJECT_ID('RefreshToken'), 
                NULL, NULL, 'LIMITED') ps
            INNER JOIN sys.indexes i ON ps.object_id = i.object_id 
                AND ps.index_id = i.index_id
            WHERE ps.avg_fragmentation_in_percent > 30";

        var fragmentedIndexes = await context.Database
            .SqlQueryRaw<IndexFragmentation>(fragmentationQuery)
            .ToListAsync();

        foreach (var index in fragmentedIndexes)
        {
            _logger.LogInformation(
                "Rebuilding fragmented index: {IndexName} (Fragmentation: {Fragmentation:F2}%)",
                index.IndexName, index.Fragmentation);

            await context.Database.ExecuteSqlRawAsync(
                $"ALTER INDEX [{0}] ON RefreshToken REBUILD", index.IndexName);
        }

        if (fragmentedIndexes.Count > 0)
        {
            _logger.LogInformation("Rebuilt {Count} fragmented indexes", fragmentedIndexes.Count);
        }
    }

    // DTO for index fragmentation query
    private class IndexFragmentation
    {
        public string IndexName { get; set; } = string.Empty;
        public double Fragmentation { get; set; }
    }
}

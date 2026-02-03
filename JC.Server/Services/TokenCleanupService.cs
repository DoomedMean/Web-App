using JC.Server.Modules.Auths;

namespace JC.Server.Services;

/// <summary>
/// Background service untuk cleanup expired & revoked refresh tokens
/// </summary>
public class TokenCleanupService : BackgroundService
{
    private readonly IServiceScopeFactory _scopeFactory;
    private readonly ILogger<TokenCleanupService> _logger;
    private readonly TimeSpan _cleanupInterval = TimeSpan.FromHours(24); // Cleanup setiap 24 jam

    public TokenCleanupService(
        IServiceScopeFactory scopeFactory,
        ILogger<TokenCleanupService> logger)
    {
        _scopeFactory = scopeFactory;
        _logger = logger;
    }

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        _logger.LogInformation("Token Cleanup Service started");

        while (!stoppingToken.IsCancellationRequested)
        {
            try
            {
                await CleanupTokensAsync();
                
                // Wait 24 jam sebelum cleanup berikutnya
                await Task.Delay(_cleanupInterval, stoppingToken);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error occurred while cleaning up tokens");
                
                // Wait 1 jam jika error, lalu retry
                await Task.Delay(TimeSpan.FromHours(1), stoppingToken);
            }
        }

        _logger.LogInformation("Token Cleanup Service stopped");
    }

    private async Task CleanupTokensAsync()
    {
        using var scope = _scopeFactory.CreateScope();
        var repository = scope.ServiceProvider.GetRequiredService<IRefreshTokenRepository>();

        _logger.LogInformation("Starting token cleanup...");

        try
        {
            // Hapus token yang:
            // 1. Sudah expired (ExpiresAt < now)
            // 2. Atau sudah revoked dan lebih dari 30 hari
            await repository.DeleteExpiredTokensAsync();
            
            _logger.LogInformation("Token cleanup completed successfully");
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to cleanup tokens");
            throw;
        }
    }
}

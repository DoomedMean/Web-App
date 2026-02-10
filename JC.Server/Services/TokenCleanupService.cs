using JC.Server.Modules.Auths;

namespace JC.Server.Services;

/// <summary>
/// Background service for cleanup expired & revoked refresh tokens
/// </summary>
public class TokenCleanupService : BackgroundService
{
    private readonly IServiceScopeFactory _scopeFactory;
    private readonly ILogger<TokenCleanupService> _logger;
    private readonly TimeSpan _cleanupInterval = TimeSpan.FromHours(24); // Cleanup after 24 jam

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

                // Wait 24 hours before next cleanup
                await Task.Delay(_cleanupInterval, stoppingToken);
            }
            catch (OperationCanceledException)
            {
                // Normal cancellation when application shutdown
                _logger.LogInformation("Token Cleanup Service is stopping due to cancellation request");
                break;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error occurred while cleaning up tokens");
                
                try
                {
                    // Wait 1 hour if error, then retry
                    await Task.Delay(TimeSpan.FromHours(1), stoppingToken);
                }
                catch (OperationCanceledException)
                {
                    // Cancellation when waiting to retry
                    _logger.LogInformation("Token Cleanup Service is stopping during retry wait");
                    break;
                }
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
            // Remove tokens that:
            // 1. Are expired (ExpiresAt < now)
            // 2. Or are revoked and older than 30 days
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

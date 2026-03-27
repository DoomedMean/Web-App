using JC.Server.Modules.Auths;

namespace JC.Server.Modules.Auths
{
    public interface IAuthService
    {
        Task<LoginResponseDto?> LoginAsync(LoginRequestDto dto, string? ipAddress, string? deviceId = null);
        Task<LoginResponseDto?> RefreshTokenAsync(string refreshToken, string? ipAddress, string? deviceId = null);
        Task RevokeTokenAsync(string refreshToken, string? ipAddress);

        Task<StoreLoginResponseDto?> StoreLoginAsync(StoreLoginRequestDto dto, string? ipAddress, string? deviceId = null, string? deviceName = null, string? userAgent = null);
        Task<StoreLoginResponseDto?> StoreRefreshTokenAsync(string refreshToken, string? ipAddress, string? deviceId = null);
        Task RevokeStoreTokenAsync(string refreshToken, string? revokedReason = null);
    }
}

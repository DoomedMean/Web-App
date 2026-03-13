using JC.Server.Modules.Auths;

namespace JC.Server.Modules.Auths
{
    public interface IAuthService
    {
        //Task<IEnumerable<AuthDto>> GetAllAsync();
        //Task<AuthDto?> GetByIdAsync(int id);
        //Task<AuthDto> CreateAsync(CreateAuthDto dto);
        //Task UpdateAsync(int id, UpdateAuthDto dto);
        //Task DeleteAsync(int id);
        Task<LoginResponseDto?> LoginAsync(LoginRequestDto dto, string? ipAddress, string? deviceId = null);
        Task<LoginResponseDto?> RefreshTokenAsync(string refreshToken, string? ipAddress, string? deviceId = null);
        Task RevokeTokenAsync(string refreshToken, string? ipAddress);
    }
}

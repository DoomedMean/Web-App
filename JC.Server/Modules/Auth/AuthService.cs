using System.Security.Cryptography;
using System.Text;
using JC.Server.Models;
using Konscious.Security.Cryptography;

namespace JC.Server.Modules.Auths
{
    public class AuthService : IAuthService
    {
        private readonly IAuthRepository _repo;

        public AuthService(IAuthRepository repo)
        {
            _repo = repo;
        }

        //public async Task<IEnumerable<AuthDto>> GetAllAsync()
        //{
        //    var users = await _repo.GetAllAsync();
        //    return users.Where(u => u != null).Select(u => MapToDto(u!));
        //}

        //public async Task<AuthDto?> GetByIdAsync(int id)
        //{
        //    var user = await _repo.GetByIdAsync(id);
        //    if (user == null) return null;
        //    return MapToDto(user);
        //}

        //public async Task<AuthDto> CreateAsync(CreateAuthDto dto)
        //{
        //    var now = DateTime.UtcNow;
        //    var user = new User
        //    {
        //        UserName = dto.UserName,
        //        Password = HashPassword(dto.Password),
        //        RoleID = dto.RoleID,
        //        isActive = dto.IsActive,
        //        CreatedAt = now,
        //        CreatedBy = dto.CreatedBy ?? "system",
        //        UpdatedAt = now,
        //        UpdatedBy = dto.CreatedBy ?? "system",
        //    };

        //    await _repo.AddAsync(user);

        //    // After save, user.UserID should be set by EF
        //    return MapToDto(user);
        //}

        //public async Task UpdateAsync(int id, UpdateAuthDto dto)
        //{
        //    var user = await _repo.GetByIdAsync(id);
        //    if (user == null) throw new KeyNotFoundException("User not found");

        //    user.UserName = dto.UserName ?? user.UserName;
        //    if (!string.IsNullOrWhiteSpace(dto.Password))
        //    {
        //        user.Password = HashPassword(dto.Password);
        //    }
        //    user.RoleID = dto.RoleID ?? user.RoleID;
        //    user.isActive = dto.IsActive ?? user.isActive;
        //    user.UpdatedAt = DateTime.UtcNow;
        //    user.UpdatedBy = dto.UpdatedBy ?? user.UpdatedBy;

        //    await _repo.UpdateAsync(user);
        //}

        //public async Task DeleteAsync(int id)
        //{
        //    var user = await _repo.GetByIdAsync(id);
        //    if (user == null) throw new KeyNotFoundException("User not found");

        //    await _repo.DeleteAsync(id);
        //}

        private static AuthDto MapToDto(User u)
        {
            return new AuthDto
            {
                UserID = u.UserID,
                UserName = u.UserName,
                RoleID = u.RoleID,
                RoleName = u.Role?.RoleName!,
                isActive = u.isActive,
                CreatedAt = u.CreatedAt,
                CreatedBy = u.CreatedBy,
                UpdatedAt = u.UpdatedAt,
                UpdatedBy = u.UpdatedBy
            };
        }

        //private const int SaltSize = 16; // 128 bits
        //private const int KeySize = 32; // 256 bits

        //// Argon2 parameters (tunable)
        //private const int ArgonIterations = 4; // number of passes
        //private const int ArgonMemoryKB = 64 * 1024; // 64 MB in KB

        //private static string HashPassword(string password)
        //{
        //    var salt = new byte[SaltSize];
        //    RandomNumberGenerator.Fill(salt);

        //    var degree = Math.Max(1, Environment.ProcessorCount);
        //    var argon = new Argon2id(Encoding.UTF8.GetBytes(password))
        //    {
        //        Salt = salt,
        //        DegreeOfParallelism = degree,
        //        Iterations = ArgonIterations,
        //        MemorySize = ArgonMemoryKB
        //    };

        //    var key = argon.GetBytes(KeySize);

        //    var saltB64 = Convert.ToBase64String(salt);
        //    var keyB64 = Convert.ToBase64String(key);

        //    // Store as: iterations.memoryKB.degree.salt.key
        //    return $"{ArgonIterations}.{ArgonMemoryKB}.{degree}.{saltB64}.{keyB64}";
        //}

        public async Task<AuthDto?> LoginAsync(LoginDto dto)
        {
            var user = await _repo.GetByNameAsync(dto.userName);
            if (user == null || !VerifyPassword(user.Password, dto.password))
            {
                return null;
            }
            return MapToDto(user);
        }

        // Verifies a stored hash in the format: iterations.memoryKB.degree.salt.key
        private static bool VerifyPassword(string hashedPassword, string password)
        {
            if (string.IsNullOrWhiteSpace(hashedPassword)) return false;

            var parts = hashedPassword.Split('.');
            if (parts.Length != 5) return false;

            if (!int.TryParse(parts[0], out var iterations)) return false;
            if (!int.TryParse(parts[1], out var memoryKB)) return false;
            if (!int.TryParse(parts[2], out var degree)) return false;

            var salt = Convert.FromBase64String(parts[3]);
            var key = Convert.FromBase64String(parts[4]);

            var argon = new Argon2id(Encoding.UTF8.GetBytes(password))
            {
                Salt = salt,
                DegreeOfParallelism = degree,
                Iterations = iterations,
                MemorySize = memoryKB
            };

            var attempted = argon.GetBytes(key.Length);

            return CryptographicOperations.FixedTimeEquals(attempted, key);
        }
    }
}

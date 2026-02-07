using JC.Server.Models;
using JC.Server.Services;
using Konscious.Security.Cryptography;
using Microsoft.EntityFrameworkCore;
using System.Security.Cryptography;
using System.Text;

namespace JC.Server.Modules.Users
{
    public class UserService : IUserService
    {
        private readonly IUserRepository _repo;
        private readonly ICurrentUserService _currentUser;

        public UserService(IUserRepository repo, ICurrentUserService currentUser)
        {
            _repo = repo;
            _currentUser = currentUser;
        }

        public async Task<IEnumerable<UserDto>> GetAllAsync()
        {
            var users = await _repo.GetAllAsync();
            return users.Where(u => u != null).Select(u => MapToDto(u!));
        }

        public async Task<UserDto?> GetByIdAsync(int id)
        {
            var user = await _repo.GetByIdAsync(id);
            if (user == null) return null;
            return MapToDto(user);
        }

        public async Task<UserDto> CreateAsync(CreateUserDto dto)
        {
            var userName = dto.UserName.Trim().ToLowerInvariant();
            
            // Check if username already exists
            if (await _repo.ExistsByNameAsync(userName))
            {
                throw new InvalidOperationException($"Username '{userName}' already exists");
            }

            var now = DateTime.UtcNow;
            var currentUserName = _currentUser.GetUserName();

            var user = new User
            {
                UserName = userName,
                Password = HashPassword(dto.Password),
                RoleID = dto.RoleID,
                isActive = dto.IsActive,
                CreatedAt = now,
                CreatedBy = currentUserName,
                UpdatedAt = now,
                UpdatedBy = currentUserName,
            };

            await _repo.AddAsync(user);

            // After save, user.UserID should be set by EF
            return MapToDto(user);
        }

        public async Task UpdateAsync(int id, UpdateUserDto dto)
        {
            var user = await _repo.GetByIdAsync(id);
            if (user == null) throw new KeyNotFoundException("User not found");

            // Check if the new username already exists (excluding current user)
            if (dto.UserName != null)
            {
                var newUserName = dto.UserName.Trim().ToLowerInvariant();
                if (newUserName != user.UserName && await _repo.ExistsByNameAsync(newUserName, id))
                {
                    throw new InvalidOperationException($"Username '{newUserName}' already exists");
                }
                user.UserName = newUserName;
            }

            if (!string.IsNullOrWhiteSpace(dto.Password))
            {
                user.Password = HashPassword(dto.Password);
            }
            user.RoleID = dto.RoleID ?? user.RoleID;
            user.isActive = dto.IsActive ?? user.isActive;
            user.UpdatedAt = DateTime.UtcNow;
            user.UpdatedBy = _currentUser.GetUserName();

            await _repo.UpdateAsync(user);
        }

        public async Task DeleteAsync(int id)
        {
            var user = await _repo.GetByIdAsync(id);
            if (user == null) throw new KeyNotFoundException("User not found");

            await _repo.DeleteAsync(id);
        }

        public async Task ChangePasswordAsync(int userId, ChangePasswordDto dto)
        {
            // Validate new password matches confirmation
            if (dto.NewPassword != dto.ConfirmPassword)
            {
                throw new InvalidOperationException("New password and confirmation password do not match");
            }

            // Get the user
            var user = await _repo.GetByIdAsync(userId);
            if (user == null)
            {
                throw new KeyNotFoundException("User not found");
            }

            // Verify current password
            if (!VerifyPassword(user.Password, dto.CurrentPassword))
            {
                throw new InvalidOperationException("Current password is incorrect");
            }

            // Validate new password is different from current
            if (dto.CurrentPassword == dto.NewPassword)
            {
                throw new InvalidOperationException("New password must be different from current password");
            }

            var currentUserName = _currentUser.GetUserName();

            // Update password
            user.Password = HashPassword(dto.NewPassword);
            user.UpdatedAt = DateTime.UtcNow;
            user.UpdatedBy = currentUserName;

            await _repo.UpdateAsync(user);
        }

        public async Task ResetPasswordAsync(ResetPasswordDto dto)
        {
            // Validate new password matches confirmation
            if (dto.NewPassword != dto.ConfirmPassword)
            {
                throw new InvalidOperationException("New password and confirmation password do not match");
            }

            // Get the user by username
            var users = await _repo.GetAllAsync();
            var user = users.FirstOrDefault(u => u.UserName.Equals(dto.UserName, StringComparison.OrdinalIgnoreCase));
            
            if (user == null)
            {
                throw new KeyNotFoundException("User not found");
            }

            // Update password
            user.Password = HashPassword(dto.NewPassword);
            user.UpdatedAt = DateTime.UtcNow;
            user.UpdatedBy = _currentUser.GetUserName();

            await _repo.UpdateAsync(user);
        }

        private static UserDto MapToDto(User u)
        {
            return new UserDto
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

        private const int SaltSize = 16; // 128 bits
        private const int KeySize = 32; // 256 bits

        // Argon2 parameters (tunable)
        private const int ArgonIterations = 4; // number of passes
        private const int ArgonMemoryKB = 64 * 1024; // 64 MB in KB

        private static string HashPassword(string password)
        {
            var salt = new byte[SaltSize];
            RandomNumberGenerator.Fill(salt);

            var degree = Math.Max(1, Environment.ProcessorCount);
            var argon = new Argon2id(Encoding.UTF8.GetBytes(password))
            {
                Salt = salt,
                DegreeOfParallelism = degree,
                Iterations = ArgonIterations,
                MemorySize = ArgonMemoryKB
            };

            var key = argon.GetBytes(KeySize);

            var saltB64 = Convert.ToBase64String(salt);
            var keyB64 = Convert.ToBase64String(key);

            // Store as: iterations.memoryKB.degree.salt.key
            return $"{ArgonIterations}.{ArgonMemoryKB}.{degree}.{saltB64}.{keyB64}";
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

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
        private readonly IWebHostEnvironment _environment;
        private readonly IHttpClientFactory _httpClientFactory;

        public UserService(IUserRepository repo, ICurrentUserService currentUser, IWebHostEnvironment environment, IHttpClientFactory httpClientFactory)
        {
            _repo = repo;
            _currentUser = currentUser;
            _environment = environment;
            _httpClientFactory = httpClientFactory;
        }

        #region Admin
        public async Task<IEnumerable<UserDto>> GetAllAsync(bool isMasterPage)
        {
            var users = await _repo.GetAllAsync(isMasterPage);
            return users.Select(MapToDto);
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
            var currentUserName = _currentUser.GetCurrentUserName();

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
            user.UpdatedBy = _currentUser.GetCurrentUserName();

            await _repo.UpdateAsync(user);
        }

        public async Task DeleteAsync(int id)
        {
            var entity = await _repo.GetByIdAsync(id);
            if (entity == null) throw new KeyNotFoundException("User not found");

            await _repo.DeleteAsync(entity);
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

            var currentUserName = _currentUser.GetCurrentUserName();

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
            user.UpdatedBy = _currentUser.GetCurrentUserName();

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
                isActive = u.isActive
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
        #endregion

        #region Store
        public async Task<IEnumerable<StoreCustomerAccountDto>> GetAllStoreCustomerAccountsAsync()
        {
            var customers = await _repo.GetAllStoreCustomerAccountsAsync();
            return customers.Select(c => MapStoreCustomerToDto(c, true));
        }

        public async Task<StoreCustomerAccountDto?> GetStoreCustomerAccountByIdAsync(string id)
        {
            Guid.TryParse(id, out Guid StoreCustomerID);
            var user = await _repo.GetStoreCustomerAccountByGuidAsync(StoreCustomerID);
            if (user == null) return null;

            return MapStoreCustomerToDto(user, includeAddresses: true);
        }

        private static StoreCustomerAccountDto MapStoreCustomerToDto(StoreCustomerAccount user, bool includeAddresses = false)
        {
            return new StoreCustomerAccountDto
            {
                StoreCustomerID = user.StoreCustomerID,
                StoreCustomerAccountID = user.StoreCustomerAccountID.ToString(),
                StoreCustomerAccountName = user.StoreCustomerAccountName,
                Sex = user.Sex,
                BirthPlace = user.BirthPlace,
                BirthDate = user.BirthDate,
                Email = user.Email,
                PhoneNumber = user.PhoneNumber,
                ImageUrl = user.ImageUrl,
                IsActive = user.IsActive,
                CreatedAt = user.CreatedAt,
                storeCustomerAddresses = includeAddresses ? user.StoreCustomerAddresses?
                    .Select(p => new StoreCustomerAddressDto
                    {
                        StoreCustomerAddressID = p.StoreCustomerAddressID,
                        Address = p.Address,
                        IsActive = p.isActive
                    }).ToList() : null
            };
        }

        public async Task CreateAccountAsync(StoreUserCreateDto dto)
        {
            // Create user account first to get UserID
            var newStoreCustomerAccount = new StoreCustomerAccount
            {
                StoreCustomerAccountName = dto.Name,
                Password = HashPassword(dto.Password),
                Sex = dto.Gender == "L" ? true : false,
                BirthPlace = dto.BirthPlace,
                BirthDate = dto.BirthDate,
                Email = dto.Email,
                Address = dto.Address,
                PhoneNumber = dto.PhoneNumber,
                ImageUrl = null, // Will be set after processing profile picture
                GoogleID = dto.GoogleId,
                IsActive = true,
                CreatedAt = DateTime.Now,
                StoreCustomerAddresses = new List<StoreCustomerAddress>
                {
                    new StoreCustomerAddress
                    {
                        Address = dto.Address,
                        isActive = true,
                        UpdatedAt = DateTime.Now 
                    }
                }
            };

            // Save to database to get UserID
            await _repo.AddStoreAccountAsync(newStoreCustomerAccount);

            // Handle profile picture - both local upload and Google URL
            string? imageUrl = null;

            if (dto.ProfilePicture != null)
            {
                // Save uploaded file with UserID as filename
                imageUrl = await SaveProfilePictureAsync(dto.ProfilePicture, newStoreCustomerAccount.StoreCustomerID);
            }
            else if (!string.IsNullOrWhiteSpace(dto.ProfilePictureUrl))
            {
                // Download Google profile picture and save with UserID
                imageUrl = await DownloadAndSaveProfilePictureAsync(dto.ProfilePictureUrl, newStoreCustomerAccount.StoreCustomerID);
            }

            // Update ImageUrl if profile picture was processed
            if (!string.IsNullOrWhiteSpace(imageUrl))
            {
                newStoreCustomerAccount.ImageUrl = imageUrl;
                await _repo.UpdateStoreAccountAsync(newStoreCustomerAccount);
            }
        }

        private async Task<string> SaveProfilePictureAsync(IFormFile file, int userId)
        {
            try
            {
                // Validate file type
                var allowedExtensions = new[] { ".jpg", ".jpeg", ".png", ".gif" };
                var extension = Path.GetExtension(file.FileName).ToLowerInvariant();

                if (!allowedExtensions.Contains(extension))
                {
                    throw new InvalidOperationException("Only image files (jpg, jpeg, png, gif) are allowed");
                }

                // Validate file size (max 5MB)
                if (file.Length > 5 * 1024 * 1024)
                {
                    throw new InvalidOperationException("File size must not exceed 5MB");
                }

                // Create uploads directory if it doesn't exist
                var uploadsPath = Path.Combine("wwwroot", "images", "profiles");
                if (!Directory.Exists(uploadsPath))
                {
                    Directory.CreateDirectory(uploadsPath);
                }

                // Use UserID as filename
                var uniqueFileName = $"{userId}{extension}";
                var filePath = Path.Combine(uploadsPath, uniqueFileName);

                // Delete old file if exists
                if (File.Exists(filePath))
                {
                    File.Delete(filePath);
                }

                // Save file
                using (var stream = new FileStream(filePath, FileMode.Create))
                {
                    await file.CopyToAsync(stream);
                }

                // Return relative URL
                return $"/images/profiles/{uniqueFileName}";
            }
            catch (Exception ex)
            {
                throw new InvalidOperationException($"Error saving profile picture: {ex.Message}");
            }
        }

        private async Task<string> DownloadAndSaveProfilePictureAsync(string imageUrl, int userId)
        {
            try
            {
                // Create HttpClient
                using var httpClient = _httpClientFactory.CreateClient();
                httpClient.Timeout = TimeSpan.FromSeconds(30);

                // Download image from URL
                var response = await httpClient.GetAsync(imageUrl);

                if (!response.IsSuccessStatusCode)
                {
                    throw new InvalidOperationException($"Failed to download image from URL. Status: {response.StatusCode}");
                }

                // Get content type to determine extension
                var contentType = response.Content.Headers.ContentType?.MediaType?.ToLowerInvariant();
                var extension = contentType switch
                {
                    "image/jpeg" => ".jpg",
                    "image/jpg" => ".jpg",
                    "image/png" => ".png",
                    _ => ".jpg" // Default to jpg
                };

                // Read image bytes
                var imageBytes = await response.Content.ReadAsByteArrayAsync();

                // Validate file size (max 5MB)
                if (imageBytes.Length > 5 * 1024 * 1024)
                {
                    throw new InvalidOperationException("Downloaded image size exceeds 5MB");
                }

                // Create uploads directory if it doesn't exist
                var uploadsPath = Path.Combine("wwwroot", "images", "profiles");
                if (!Directory.Exists(uploadsPath))
                {
                    Directory.CreateDirectory(uploadsPath);
                }

                // Use UserID as filename
                var uniqueFileName = $"{userId}{extension}";
                var filePath = Path.Combine(uploadsPath, uniqueFileName);

                // Delete old file if exists (different extension)
                var allExtensions = new[] { ".jpg", ".jpeg", ".png", ".gif" };
                foreach (var ext in allExtensions)
                {
                    var oldFilePath = Path.Combine(uploadsPath, $"{userId}{ext}");
                    if (File.Exists(oldFilePath))
                    {
                        File.Delete(oldFilePath);
                    }
                }

                // Save file
                await File.WriteAllBytesAsync(filePath, imageBytes);

                // Return relative URL
                return $"/images/profiles/{uniqueFileName}";
            }
            catch (HttpRequestException ex)
            {
                throw new InvalidOperationException($"Failed to download image from Google: {ex.Message}");
            }
            catch (TaskCanceledException)
            {
                throw new InvalidOperationException("Image download timeout. Please try again.");
            }
            catch (Exception ex)
            {
                throw new InvalidOperationException($"Error downloading and saving profile picture: {ex.Message}");
            }
        }
        public async Task<StoreCustomerAddressDto> UpdateStoreCustomerAddressAsync(StoreCustomerAddressDto dto, string action)
        {
            Guid.TryParse(dto.StoreCustomerAccountID, out Guid userid);
            var user = await _repo.GetStoreCustomerAccountByGuidAsync(userid);
            if (user == null) throw new KeyNotFoundException("User Not found");

            StoreCustomerAddress? affectedAddress = null;

            if (action == "ADD")
            {
                var newAddress = new StoreCustomerAddress
                {
                    Address = dto.Address ?? string.Empty,
                    isActive = false,
                    UpdatedAt = DateTime.Now
                };
                user.StoreCustomerAddresses.Add(newAddress);
                affectedAddress = newAddress;
            }
            else
            {
                var row = user.StoreCustomerAddresses.FirstOrDefault(p => p.StoreCustomerAddressID == dto.StoreCustomerAddressID);
                if (row != null)
                {
                    affectedAddress = row;
                    user.StoreCustomerAddresses.Remove(row);
                }
            }
            await _repo.UpdateStoreAccountAsync(user);

            // Return the affected address DTO
            if (affectedAddress != null)
            {
                return new StoreCustomerAddressDto
                {
                    StoreCustomerAccountID = dto.StoreCustomerAccountID,
                    StoreCustomerAddressID = affectedAddress.StoreCustomerAddressID,
                    Address = affectedAddress.Address,
                    IsActive = affectedAddress.isActive
                };
            }

            // Return dto as fallback (should not happen in normal flow)
            return dto;
        }
        #endregion
    }
}

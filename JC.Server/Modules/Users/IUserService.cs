using JC.Server.Models;

namespace JC.Server.Modules.Users
{
    public interface IUserService
    {
        Task<IEnumerable<UserDto>> GetAllAsync(bool isMasterPage);
        Task<UserDto?> GetByIdAsync(int id);
        Task<UserDto> CreateAsync(CreateUserDto dto);
        Task UpdateAsync(int id, UpdateUserDto dto);
        Task DeleteAsync(int id);
        Task ChangePasswordAsync(int userId, ChangePasswordDto dto);
        Task ResetPasswordAsync(ResetPasswordDto dto);
        #region Store
        Task<StoreCustomerAccountDto?> GetStoreCustomerAccountByIdAsync(string id);
        Task<IEnumerable<StoreCustomerAccountDto>> GetAllStoreCustomerAccountsAsync();
        Task CreateAccountAsync(StoreUserCreateDto dto);
        Task<StoreCustomerAddressDto> UpdateStoreCustomerAddressAsync(StoreCustomerAddressDto dto, string action = "ADD");
        #endregion
    }
}

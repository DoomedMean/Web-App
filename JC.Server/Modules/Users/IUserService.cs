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
        Task CreateAccountAsync(StoreUserCreateDto dto);
        #endregion
    }
}

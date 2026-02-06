using JC.Server.Models;

namespace JC.Server.Modules.Roles
{
    public interface IRoleRepository
    {
        Task<IEnumerable<Role?>> GetAllAsync();
        Task<Role?> GetByIdAsync(int id);
        Task<bool> ExistsByNameAsync(string roleName, int? excludeRoleId = null);
        Task AddAsync(Role entity);
        Task UpdateAsync(Role entity);
        Task DeleteAsync(int id);
    }
}

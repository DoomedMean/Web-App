using JC.Server.Models;

namespace JC.Server.Modules.Roles
{
    public interface IRoleRepository
    {
        Task<IEnumerable<Role?>> GetAllAsync();
        Task<Role?> GetByIdAsync(int id);
        Task AddAsync(Role entity);
        Task UpdateAsync(Role entity);
    }
}

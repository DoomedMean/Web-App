using JC.Server.Data;
using JC.Server.Models;

namespace JC.Server.Modules.Roles
{
    public interface IRoleRepository : IGenericMasterRepository<Role>
    {
        Task ToggleStatusAsync(Role entity);
        Task<bool> ExistsByNameAsync(string roleName, int? excludeRoleId = null);
    }
}

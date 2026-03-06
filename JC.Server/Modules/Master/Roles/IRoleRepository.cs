using JC.Server.Shared.Interfaces;
using JC.Server.Models;

namespace JC.Server.Modules.Master.Roles
{
    public interface IRoleRepository : IGenericMasterRepository<Role>
    {
        Task ToggleStatusAsync(Role entity);
        Task<bool> ExistsByNameAsync(string roleName, int? excludeRoleId = null);
    }
}

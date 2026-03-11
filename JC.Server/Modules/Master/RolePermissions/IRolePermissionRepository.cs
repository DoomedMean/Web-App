using JC.Server.Models;

namespace JC.Server.Modules.Master.RolePermissions
{
    public interface IRolePermissionRepository
    {
        Task<IEnumerable<RolePermission>> GetByRoleIdAsync(int roleId);
        Task<RolePermission?> GetByRoleAndModuleAsync(int roleId, string module);
        Task<IEnumerable<RolePermission>> GetByUserIdAsync(int userId);
        Task<bool> HasPermissionAsync(int roleId, string module, string permission);
        Task AddAsync(RolePermission entity);
        Task AddRangeAsync(IEnumerable<RolePermission> entities);
        Task UpdateAsync(RolePermission entity);
        Task UpdateRangeAsync(IEnumerable<RolePermission> entities);
        Task DeleteAsync(RolePermission entity);
        Task DeleteByRoleIdAsync(int roleId);
        Task<bool> ExistsAsync(int roleId, string module);
    }
}

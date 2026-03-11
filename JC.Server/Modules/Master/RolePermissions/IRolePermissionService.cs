namespace JC.Server.Modules.Master.RolePermissions
{
    public interface IRolePermissionService
    {
        Task<IEnumerable<RolePermissionDto>> GetByRoleIdAsync(int roleId);
        Task<RolePermissionDto?> GetByRoleAndModuleAsync(int roleId, string module);
        Task<bool> HasPermissionAsync(int roleId, string module, string permission);
        Task<Dictionary<string, RolePermissionDto>> GetUserPermissionsAsync(int userId);
        Task<RolePermissionDto> CreateAsync(CreateRolePermissionDto dto);
        Task UpdateAsync(int roleId, string module, UpdateRolePermissionDto dto);
        Task UpdateBulkAsync(int roleId, IEnumerable<UpdateRolePermissionDto> permissions);
        Task DeleteAsync(int roleId, string module);
        Task DeleteByRoleIdAsync(int roleId);
    }
}

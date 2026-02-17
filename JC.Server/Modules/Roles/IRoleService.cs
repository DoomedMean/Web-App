using JC.Server.Data;

namespace JC.Server.Modules.Roles
{
    public interface IRoleService : IGenericMasterService<RoleDto, CreateRoleDto, UpdateRoleDto>
    {
        Task ToggleStatusAsync(int id);
    }
}

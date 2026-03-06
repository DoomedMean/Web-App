using JC.Server.Shared.Interfaces;

namespace JC.Server.Modules.Master.Roles
{
    public interface IRoleService : IGenericMasterService<RoleDto, CreateRoleDto, UpdateRoleDto>
    {
        Task ToggleStatusAsync(int id);
    }
}

namespace JC.Server.Modules.Roles
{
    public interface IRoleService
    {
        Task<IEnumerable<RoleDto>> GetAllAsync();
        Task<RoleDto?> GetByIdAsync(int id);
        Task<RoleDto> CreateAsync(CreateRoleDto dto);
        Task UpdateAsync(int id, UpdateRoleDto dto);
        Task DeleteAsync(int id);
    }
}

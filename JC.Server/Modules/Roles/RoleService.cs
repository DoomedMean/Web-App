using JC.Server.Models;
using JC.Server.Services;

namespace JC.Server.Modules.Roles
{
    public class RoleService : IRoleService
    {
        private readonly IRoleRepository _repo;
        private readonly ICurrentUserService _currentUser;

        public RoleService(IRoleRepository repo, ICurrentUserService currentUser)
        {
            _repo = repo;
            _currentUser = currentUser;
        }

        public async Task<IEnumerable<RoleDto>> GetAllAsync()
        {
            var roles = await _repo.GetAllAsync();
            return roles.Where(r => r != null).Select(r => MapToDto(r!));
        }

        public async Task<RoleDto> CreateAsync(CreateRoleDto dto)
        {
            var now = DateTime.UtcNow;
            var role = new Role
            {
                RoleName = dto.RoleName.Trim(),
                Description = dto.Description?.Trim(),
                isActive = dto.IsActive,
                CreatedAt = now,
                CreatedBy = _currentUser.GetUserNameOrDefault(),
                UpdatedAt = now,
                UpdatedBy = _currentUser.GetUserNameOrDefault(),
            };

            await _repo.AddAsync(role);

            // After save, user.UserID should be set by EF
            return MapToDto(role);
        }

        public async Task UpdateAsync(int id, UpdateRoleDto dto)
        {
            var role = await _repo.GetByIdAsync(id);
            if (role == null) throw new KeyNotFoundException("Role not found");

            role.RoleName = dto.RoleName?.Trim() ?? role.RoleName;
            role.Description = dto.Description?.Trim() ?? role.Description;
            role.isActive = dto.IsActive ?? role.isActive;
            role.UpdatedAt = DateTime.UtcNow;
            role.UpdatedBy = _currentUser.GetUserNameOrDefault();

            await _repo.UpdateAsync(role);
        }

        private static RoleDto MapToDto(Role r)
        {
            return new RoleDto
            {
                RoleID = r.RoleID,
                RoleName = r.RoleName!,
                Description = r.Description,
                isActive = r.isActive,
                CreatedAt = r.CreatedAt,
                CreatedBy = r.CreatedBy,
                UpdatedAt = r.UpdatedAt,
                UpdatedBy = r.UpdatedBy
            };
        }        
    }
}

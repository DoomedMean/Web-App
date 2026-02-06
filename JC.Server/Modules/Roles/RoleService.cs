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

        public async Task<RoleDto?> GetByIdAsync(int id)
        {
            var role = await _repo.GetByIdAsync(id);
            if (role == null) return null;
            return MapToDto(role);
        }

        public async Task<RoleDto> CreateAsync(CreateRoleDto dto)
        {
            var roleName = dto.RoleName.Trim().ToUpperInvariant();
            
            // Check if role name already exists
            if (await _repo.ExistsByNameAsync(roleName))
            {
                throw new InvalidOperationException($"Role with name '{roleName}' already exists");
            }

            var now = DateTime.UtcNow;
            var role = new Role
            {
                RoleName = roleName,
                Description = dto.Description?.Trim(),
                isActive = dto.IsActive,
                CreatedAt = now,
                CreatedBy = _currentUser.GetUserName(),
                UpdatedAt = now,
                UpdatedBy = _currentUser.GetUserName(),
            };

            await _repo.AddAsync(role);

            // After save, user.UserID should be set by EF
            return MapToDto(role);
        }

        public async Task UpdateAsync(int id, UpdateRoleDto dto)
        {
            var role = await _repo.GetByIdAsync(id);
            if (role == null) throw new KeyNotFoundException("Role not found");

            // Check if the new role name already exists (excluding current role)
            if (dto.RoleName != null)
            {
                var newRoleName = dto.RoleName.Trim().ToUpperInvariant();
                if (newRoleName != role.RoleName && await _repo.ExistsByNameAsync(newRoleName, id))
                {
                    throw new InvalidOperationException($"Role with name '{newRoleName}' already exists");
                }
                role.RoleName = newRoleName;
            }

            role.Description = dto.Description?.Trim() ?? role.Description;
            role.isActive = dto.IsActive ?? role.isActive;
            role.UpdatedAt = DateTime.UtcNow;
            role.UpdatedBy = _currentUser.GetUserName();

            await _repo.UpdateAsync(role);
        }

        public async Task DeleteAsync(int id)
        {
            var role = await _repo.GetByIdAsync(id);
            if (role == null) throw new KeyNotFoundException("Role not found");

            await _repo.DeleteAsync(id);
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

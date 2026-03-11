using JC.Server.Models;
using JC.Server.Services;
using JC.Server.Modules.Master.RolePermissions;
using System.ComponentModel.DataAnnotations;

namespace JC.Server.Modules.Master.Roles
{
    public class RoleService : IRoleService
    {
        private readonly IRoleRepository _repo;
        private readonly IRolePermissionRepository _permissionRepo;
        private readonly ICurrentUserService _currentUser;

        public RoleService(IRoleRepository repo, IRolePermissionRepository permissionRepo, ICurrentUserService currentUser)
        {
            _repo = repo;
            _permissionRepo = permissionRepo;
            _currentUser = currentUser;
        }

        public async Task<IEnumerable<RoleDto>> GetAllAsync(bool isMasterPage = false)
        {
            var roles = await _repo.GetAllAsync(isMasterPage);
            return roles.Select(MapToDto);
        }

        public async Task<RoleDto?> GetByIdAsync(int id)
        {
            var role = await _repo.GetByIdAsync(id);
            if (role == null) return null;
            return MapToDto(role);
        }

        public async Task<RoleDto> CreateAsync(CreateRoleDto dto)
        {
            var roleName = dto.RoleName?.Trim().ToUpperInvariant();

            if (string.IsNullOrWhiteSpace(roleName))
                throw new ValidationException("Role Name cannot be empty.");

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
                CreatedBy = _currentUser.GetCurrentUserName(),
                UpdatedAt = now,
                UpdatedBy = _currentUser.GetCurrentUserName(),
            };

            await _repo.AddAsync(role);

            // Add permissions if provided
            if (dto.Permissions != null && dto.Permissions.Any())
            {
                var permissions = dto.Permissions.Select(p => new RolePermission
                {
                    RoleID = role.RoleID,
                    Module = p.Module,
                    View = p.View,
                    Add = p.Add,
                    Update = p.Update,
                    UpdatedAt = now,
                    UpdatedBy = _currentUser.GetCurrentUserName()
                }).ToList();

                await _permissionRepo.AddRangeAsync(permissions);
                role.RolePermissions = permissions;
            }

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

                if (string.IsNullOrWhiteSpace(newRoleName))
                    throw new ValidationException("Role Name cannot be empty.");

                if (newRoleName != role.RoleName && await _repo.ExistsByNameAsync(newRoleName, id))
                {
                    throw new InvalidOperationException($"Role with name '{newRoleName}' already exists");
                }
                role.RoleName = newRoleName;
            }

            role.Description = dto.Description?.Trim() ?? role.Description;
            role.isActive = dto.IsActive ?? role.isActive;
            role.UpdatedAt = DateTime.UtcNow;
            role.UpdatedBy = _currentUser.GetCurrentUserName();

            await _repo.UpdateAsync(role);

            // Update permissions if provided
            if (dto.Permissions != null && dto.Permissions.Any())
            {
                var now = DateTime.UtcNow;
                var currentUser = _currentUser.GetCurrentUserName();
                var existingPermissions = (await _permissionRepo.GetByRoleIdAsync(id)).ToList();

                var permissionsToUpdate = new List<RolePermission>();
                var permissionsToAdd = new List<RolePermission>();

                foreach (var permDto in dto.Permissions)
                {
                    var existing = existingPermissions.FirstOrDefault(p => p.Module == permDto.Module);

                    if (existing != null)
                    {
                        existing.View = permDto.View;
                        existing.Add = permDto.Add;
                        existing.Update = permDto.Update;
                        existing.UpdatedAt = now;
                        existing.UpdatedBy = currentUser;
                        permissionsToUpdate.Add(existing);
                    }
                    else
                    {
                        permissionsToAdd.Add(new RolePermission
                        {
                            RoleID = id,
                            Module = permDto.Module,
                            View = permDto.View,
                            Add = permDto.Add,
                            Update = permDto.Update,
                            UpdatedAt = now,
                            UpdatedBy = currentUser
                        });
                    }
                }

                if (permissionsToUpdate.Any())
                    await _permissionRepo.UpdateRangeAsync(permissionsToUpdate);

                if (permissionsToAdd.Any())
                    await _permissionRepo.AddRangeAsync(permissionsToAdd);
            }
        }

        public async Task DeleteAsync(int id)
        {
            var entity = await _repo.GetByIdAsync(id);
            if (entity == null) throw new KeyNotFoundException("Role not found");

            await _repo.DeleteAsync(entity);
        }

        private static RoleDto MapToDto(Role r)
        {
            return new RoleDto
            {
                RoleID = r.RoleID,
                RoleName = r.RoleName!,
                Description = r.Description,
                isActive = r.isActive,
                Permissions = r.RolePermissions?.Select(p => new RolePermissionDto
                {
                    RoleID = p.RoleID,
                    Module = p.Module,
                    View = p.View,
                    Add = p.Add,
                    Update = p.Update
                }).ToList() ?? new List<RolePermissionDto>()
            };
        }

        public async Task ToggleStatusAsync(int id)
        {
            var entity = await _repo.GetByIdAsync(id);
            if (entity == null)
                throw new KeyNotFoundException("Role not found");

            entity.isActive = !entity.isActive;

            await _repo.ToggleStatusAsync(entity);
        }
    }
}

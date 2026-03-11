using JC.Server.Models;
using JC.Server.Services;
using System.ComponentModel.DataAnnotations;

namespace JC.Server.Modules.Master.RolePermissions
{
    public class RolePermissionService : IRolePermissionService
    {
        private readonly IRolePermissionRepository _repo;
        private readonly ICurrentUserService _currentUser;

        public RolePermissionService(IRolePermissionRepository repo, ICurrentUserService currentUser)
        {
            _repo = repo;
            _currentUser = currentUser;
        }

        public async Task<IEnumerable<RolePermissionDto>> GetByRoleIdAsync(int roleId)
        {
            var permissions = await _repo.GetByRoleIdAsync(roleId);
            return permissions.Select(MapToDto);
        }

        public async Task<RolePermissionDto?> GetByRoleAndModuleAsync(int roleId, string module)
        {
            var permission = await _repo.GetByRoleAndModuleAsync(roleId, module);
            return permission == null ? null : MapToDto(permission);
        }

        public async Task<bool> HasPermissionAsync(int roleId, string module, string permission)
        {
            return await _repo.HasPermissionAsync(roleId, module, permission);
        }

        public async Task<Dictionary<string, RolePermissionDto>> GetUserPermissionsAsync(int userId)
        {
            var permissions = await _repo.GetByUserIdAsync(userId);
            
            return permissions
                .GroupBy(p => p.Module)
                .ToDictionary(
                    g => g.Key,
                    g => g.Select(MapToDto).First()
                );
        }

        public async Task<RolePermissionDto> CreateAsync(CreateRolePermissionDto dto)
        {
            if (string.IsNullOrWhiteSpace(dto.Module))
                throw new ValidationException("Module cannot be empty.");

            // Check if permission already exists
            if (await _repo.ExistsAsync(dto.RoleID, dto.Module))
            {
                throw new InvalidOperationException($"Permission for module '{dto.Module}' already exists for this role");
            }

            var now = DateTime.UtcNow;
            var permission = new RolePermission
            {
                RoleID = dto.RoleID,
                Module = dto.Module,
                View = dto.View,
                Add = dto.Add,
                Update = dto.Update,
                UpdatedAt = now,
                UpdatedBy = _currentUser.GetCurrentUserName()
            };

            await _repo.AddAsync(permission);
            return MapToDto(permission);
        }

        public async Task UpdateAsync(int roleId, string module, UpdateRolePermissionDto dto)
        {
            var permission = await _repo.GetByRoleAndModuleAsync(roleId, module);
            if (permission == null)
                throw new KeyNotFoundException($"Permission not found for role {roleId} and module {module}");

            permission.View = dto.View;
            permission.Add = dto.Add;
            permission.Update = dto.Update;
            permission.UpdatedAt = DateTime.UtcNow;
            permission.UpdatedBy = _currentUser.GetCurrentUserName();

            await _repo.UpdateAsync(permission);
        }

        public async Task UpdateBulkAsync(int roleId, IEnumerable<UpdateRolePermissionDto> permissions)
        {
            var existingPermissions = (await _repo.GetByRoleIdAsync(roleId)).ToList();
            var now = DateTime.UtcNow;
            var currentUser = _currentUser.GetCurrentUserName();

            var permissionsToUpdate = new List<RolePermission>();
            var permissionsToAdd = new List<RolePermission>();

            foreach (var dto in permissions)
            {
                var existing = existingPermissions.FirstOrDefault(p => p.Module == dto.Module);
                
                if (existing != null)
                {
                    existing.View = dto.View;
                    existing.Add = dto.Add;
                    existing.Update = dto.Update;
                    existing.UpdatedAt = now;
                    existing.UpdatedBy = currentUser;
                    permissionsToUpdate.Add(existing);
                }
                else
                {
                    permissionsToAdd.Add(new RolePermission
                    {
                        RoleID = roleId,
                        Module = dto.Module,
                        View = dto.View,
                        Add = dto.Add,
                        Update = dto.Update,
                        UpdatedAt = now,
                        UpdatedBy = currentUser
                    });
                }
            }

            if (permissionsToUpdate.Any())
                await _repo.UpdateRangeAsync(permissionsToUpdate);

            if (permissionsToAdd.Any())
                await _repo.AddRangeAsync(permissionsToAdd);
        }

        public async Task DeleteAsync(int roleId, string module)
        {
            var permission = await _repo.GetByRoleAndModuleAsync(roleId, module);
            if (permission == null)
                throw new KeyNotFoundException($"Permission not found for role {roleId} and module {module}");

            await _repo.DeleteAsync(permission);
        }

        public async Task DeleteByRoleIdAsync(int roleId)
        {
            await _repo.DeleteByRoleIdAsync(roleId);
        }

        private static RolePermissionDto MapToDto(RolePermission rp)
        {
            return new RolePermissionDto
            {
                RoleID = rp.RoleID,
                Module = rp.Module,
                View = rp.View,
                Add = rp.Add,
                Update = rp.Update
            };
        }
    }
}

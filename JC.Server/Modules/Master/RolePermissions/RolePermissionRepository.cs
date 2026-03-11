using JC.Server.Data;
using JC.Server.Models;
using Microsoft.EntityFrameworkCore;

namespace JC.Server.Modules.Master.RolePermissions
{
    public class RolePermissionRepository : IRolePermissionRepository
    {
        protected readonly AppDbContext _context;

        public RolePermissionRepository(AppDbContext context)
        {
            _context = context;
        }

        public async Task<IEnumerable<RolePermission>> GetByRoleIdAsync(int roleId)
        {
            return await _context.RolePermissions
                .Where(rp => rp.RoleID == roleId)
                .ToListAsync();
        }

        public async Task<RolePermission?> GetByRoleAndModuleAsync(int roleId, string module)
        {
            return await _context.RolePermissions
                .FirstOrDefaultAsync(rp => rp.RoleID == roleId && rp.Module == module);
        }

        public async Task<IEnumerable<RolePermission>> GetByUserIdAsync(int userId)
        {
            return await _context.RolePermissions
                .Include(rp => rp.Role)
                .Where(rp => rp.Role.Users.Any(u => u.UserID == userId))
                .ToListAsync();
        }

        public async Task<bool> HasPermissionAsync(int roleId, string module, string permission)
        {
            var rolePermission = await _context.RolePermissions
                .FirstOrDefaultAsync(rp => rp.RoleID == roleId && rp.Module == module);

            if (rolePermission == null) return false;

            return permission.ToLower() switch
            {
                "view" => rolePermission.View,
                "add" => rolePermission.Add,
                "update" => rolePermission.Update,
                _ => false
            };
        }

        public async Task AddAsync(RolePermission entity)
        {
            await _context.RolePermissions.AddAsync(entity);
            await _context.SaveChangesAsync();
        }

        public async Task AddRangeAsync(IEnumerable<RolePermission> entities)
        {
            await _context.RolePermissions.AddRangeAsync(entities);
            await _context.SaveChangesAsync();
        }

        public async Task UpdateAsync(RolePermission entity)
        {
            _context.RolePermissions.Update(entity);
            await _context.SaveChangesAsync();
        }

        public async Task UpdateRangeAsync(IEnumerable<RolePermission> entities)
        {
            _context.RolePermissions.UpdateRange(entities);
            await _context.SaveChangesAsync();
        }

        public async Task DeleteAsync(RolePermission entity)
        {
            _context.RolePermissions.Remove(entity);
            await _context.SaveChangesAsync();
        }

        public async Task DeleteByRoleIdAsync(int roleId)
        {
            var permissions = await _context.RolePermissions
                .Where(rp => rp.RoleID == roleId)
                .ToListAsync();

            _context.RolePermissions.RemoveRange(permissions);
            await _context.SaveChangesAsync();
        }

        public async Task<bool> ExistsAsync(int roleId, string module)
        {
            return await _context.RolePermissions
                .AnyAsync(rp => rp.RoleID == roleId && rp.Module == module);
        }
    }
}

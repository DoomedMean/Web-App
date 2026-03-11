using JC.Server.Data;
using JC.Server.Models;
using Microsoft.EntityFrameworkCore;

namespace JC.Server.Modules.Master.Roles
{
    public class RoleRepository : IRoleRepository
    {
        protected readonly AppDbContext _context;
        public RoleRepository(AppDbContext context)
        {
            _context = context;
        }

        public async Task<IEnumerable<Role>> GetAllAsync(bool isMasterPage = false)
        {
            var query = _context.Roles
                .Include(r => r.RolePermissions)
                .AsQueryable();

            return isMasterPage 
                ? await query.ToListAsync() 
                : await query.Where(x => x.isActive).ToListAsync();
        }

        public async Task<Role?> GetByIdAsync(int id)
        {
            return await _context.Roles
                .Include(r => r.RolePermissions)
                .FirstOrDefaultAsync(r => r.RoleID == id);
        }

        public async Task<bool> ExistsByNameAsync(string roleName, int? excludeRoleId = null)
        {
            var query = _context.Roles.Where(r => r.RoleName.ToUpper() == roleName.ToUpper());
            
            if (excludeRoleId.HasValue)
            {
                query = query.Where(r => r.RoleID != excludeRoleId.Value);
            }
            
            return await query.AnyAsync();
        }

        public async Task AddAsync(Role entity)
        {
            await _context.Roles.AddAsync(entity);
            await _context.SaveChangesAsync();
        }

        public async Task UpdateAsync(Role entity)
        {
            _context.Roles.Update(entity);
            await _context.SaveChangesAsync();
        }

        public async Task DeleteAsync(Role entity)
        {
            _context.Roles.Remove(entity);
            await _context.SaveChangesAsync();
        }

        public async Task ToggleStatusAsync(Role entity)
        {
            await _context.SaveChangesAsync();
        }
    }
}

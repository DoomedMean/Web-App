using JC.Server.Data;
using JC.Server.Models;
using Microsoft.EntityFrameworkCore;

namespace JC.Server.Modules.Master.UoMs
{
    public class UoMRepository : IUoMRepository
    {
        protected readonly AppDbContext _context;

        public UoMRepository(AppDbContext context)
        {
            _context = context;
        }

        public async Task<IEnumerable<UoM>> GetAllAsync(bool isMasterPage = false)
        {
            return isMasterPage ? await _context.UoMs.OrderBy(uom => uom.UomName).ToListAsync() : await _context.UoMs.OrderBy(uom => uom.UomName).Where(u => u.isActive).ToListAsync();
        }

        public async Task<UoM?> GetByIdAsync(int id)
        {
            var uom = await _context.UoMs.FirstOrDefaultAsync(u => u.UomID == id);
            return uom;
        }

        public async Task AddAsync(UoM entity)
        {
            await _context.UoMs.AddAsync(entity);
            await _context.SaveChangesAsync();
        }

        public async Task DeleteAsync(UoM entity)
        {
            _context.UoMs.Remove(entity);
            await _context.SaveChangesAsync();
        }

        public async Task UpdateAsync(UoM entity)
        {
            _context.UoMs.Update(entity);
            await _context.SaveChangesAsync();
        }

        public async Task ToggleStatusAsync(UoM entity)
        {
            await _context.SaveChangesAsync();
        }

        public async Task<bool> ExistsByCodeAsync(string uomCode, int? excludeUomId = null)
        {
            var query = _context.UoMs.Where(u => u.UomCode.ToLower() == uomCode.ToLower());

            if (excludeUomId.HasValue)
            {
                query = query.Where(u => u.UomID != excludeUomId.Value);
            }
            
            return await query.AnyAsync();
        }

        public async Task<UoM?> GetByCodeAsync(string code)
        {
            return await _context.UoMs
                .FirstOrDefaultAsync(c => c.UomCode.ToUpper() == code.ToUpper());
        }
    }
}

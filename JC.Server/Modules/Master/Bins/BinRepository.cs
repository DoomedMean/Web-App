using JC.Server.Data;
using JC.Server.Models;
using Microsoft.EntityFrameworkCore;

namespace JC.Server.Modules.Master.Bins
{
    public class BinRepository : IBinRepository
    {
        protected readonly AppDbContext _context;
        
        public BinRepository(AppDbContext context)
        {
            _context = context;
        }

        public async Task<IEnumerable<Bin>> GetAllAsync(bool isMasterPage = false)
        {
            return isMasterPage ? await _context.Bins.Include(a => a.Location).ToListAsync() : await _context.Bins.Include(a => a.Location).Where(x => x.isActive).ToListAsync();
        }

        public async Task<Bin?> GetByIdAsync(int id)
        {
            var bin = await _context.Bins.FindAsync(id);
            return bin;
        }

        public async Task<bool> ExistsByNameAsync(int locationID, string binName, int? excludeBinId = null)
        {
            var query = _context.Bins.Where(b => b.LocationID == locationID && b.BinName.ToUpper() == binName.ToUpper());
            
            if (excludeBinId.HasValue)
            {
                query = query.Where(b => b.BinID != excludeBinId.Value);
            }
            
            return await query.AnyAsync();
        }

        public async Task AddAsync(Bin entity)
        {
            await _context.Bins.AddAsync(entity);
            await _context.SaveChangesAsync();
        }

        public async Task UpdateAsync(Bin entity)
        {
            _context.Bins.Update(entity);
            await _context.SaveChangesAsync();
        }

        public async Task DeleteAsync(Bin entity)
        {
            _context.Bins.Remove(entity);
            await _context.SaveChangesAsync();
        }

        public async Task ToggleStatusAsync(Bin entity)
        {
            await _context.SaveChangesAsync();
        }
    }
}

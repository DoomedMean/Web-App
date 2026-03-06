using JC.Server.Data;
using JC.Server.Models;
using Microsoft.EntityFrameworkCore;

namespace JC.Server.Modules.Master.Locations
{
    public class LocationRepository : ILocationRepository
    {
        private readonly AppDbContext _context;

        public LocationRepository(AppDbContext context)
        {
            _context = context;
        }

        public async Task<IEnumerable<Location>> GetAllAsync(bool isMasterPage = false)
        {
            return isMasterPage ? await _context.Locations.ToListAsync() : await _context.Locations.Where(x => x.isActive).ToListAsync();
        }

        public async Task<Location?> GetByIdAsync(int id)
        {
            return await _context.Locations
                .FirstOrDefaultAsync(x => x.LocationID == id);
        }

        public async Task<Location?> GetByCodeAsync(string code)
        {
            return await _context.Locations
                .FirstOrDefaultAsync(x => x.LocationCode == code);
        }

        public async Task AddAsync(Location location)
        {
            _context.Locations.Add(location);
            await _context.SaveChangesAsync();
        }

        public async Task UpdateAsync(Location location)
        {
            _context.Entry(location).State = EntityState.Modified;
            await _context.SaveChangesAsync();
        }

        public async Task DeleteAsync(Location entity)
        {
            _context.Locations.Remove(entity);
            await _context.SaveChangesAsync();
        }

        public async Task ToggleStatusAsync(Location entity)
        {
            await _context.SaveChangesAsync();
        }

        public async Task<bool> ExistsByCodeAsync(string code, int? excludeId = null)
        {
            var query = _context.Locations.Where(x => x.LocationCode == code);
            
            if (excludeId.HasValue)
            {
                query = query.Where(x => x.LocationID != excludeId.Value);
            }
            
            return await query.AnyAsync();
        }
    }
}

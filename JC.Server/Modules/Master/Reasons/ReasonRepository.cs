using JC.Server.Data;
using JC.Server.Models;
using Microsoft.EntityFrameworkCore;

namespace JC.Server.Modules.Master.Reasons
{
    public class ReasonRepository : IReasonRepository
    {
        protected readonly AppDbContext _context;
        
        public ReasonRepository(AppDbContext context)
        {
            _context = context;
        }

        public async Task<IEnumerable<Reason>> GetAllAsync(bool isMasterPage = false)
        {
            return isMasterPage ? await _context.Reasons.ToListAsync() : await _context.Reasons.Where(x => x.isActive).ToListAsync();
        }

        public async Task<Reason?> GetByIdAsync(int id)
        {
            var reason = await _context.Reasons.FindAsync(id);
            return reason;
        }

        public async Task<bool> ExistsByCodeAsync(string reasonCode, int? excludeReasonId = null)
        {
            var query = _context.Reasons.Where(r => r.ReasonCode.ToUpper() == reasonCode.ToUpper());
            
            if (excludeReasonId.HasValue)
            {
                query = query.Where(r => r.ReasonID != excludeReasonId.Value);
            }
            
            return await query.AnyAsync();
        }

        public async Task AddAsync(Reason entity)
        {
            await _context.Reasons.AddAsync(entity);
            await _context.SaveChangesAsync();
        }

        public async Task UpdateAsync(Reason entity)
        {
            _context.Reasons.Update(entity);
            await _context.SaveChangesAsync();
        }

        public async Task DeleteAsync(Reason entity)
        {
            _context.Reasons.Remove(entity);
            await _context.SaveChangesAsync();
        }

        public async Task ToggleStatusAsync(Reason entity)
        {
            await _context.SaveChangesAsync();
        }
    }
}

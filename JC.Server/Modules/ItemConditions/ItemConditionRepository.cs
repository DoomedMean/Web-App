using JC.Server.Data;
using JC.Server.Models;
using Microsoft.EntityFrameworkCore;

namespace JC.Server.Modules.ItemConditions
{
    public class ItemConditionRepository : IItemConditionRepository
    {
        private readonly AppDbContext _context;

        public ItemConditionRepository(AppDbContext context)
        {
            _context = context;
        }

        public async Task<IEnumerable<ItemCondition>> GetAllAsync(bool isMasterPage = false)
        {
            return isMasterPage ? await _context.ItemConditions.ToListAsync() : await _context.ItemConditions.Where(x => x.isActive).ToListAsync();
        }

        public async Task<ItemCondition?> GetByIdAsync(int id)
        {
            return await _context.ItemConditions
                .FirstOrDefaultAsync(x => x.ItemConditionID == id);
        }

        public async Task<ItemCondition?> GetByCodeAsync(string code)
        {
            return await _context.ItemConditions
                .FirstOrDefaultAsync(x => x.ItemConditionCode == code);
        }

        public async Task AddAsync(ItemCondition itemCondition)
        {
            _context.ItemConditions.Add(itemCondition);
            await _context.SaveChangesAsync();
        }

        public async Task UpdateAsync(ItemCondition itemCondition)
        {
            _context.Entry(itemCondition).State = EntityState.Modified;
            await _context.SaveChangesAsync();
        }

        public async Task DeleteAsync(ItemCondition entity)
        {
            _context.ItemConditions.Remove(entity);
            await _context.SaveChangesAsync();
        }

        public async Task ToggleStatusAsync(ItemCondition entity)
        {
            await _context.SaveChangesAsync();
        }

        public async Task<bool> ExistsByCodeAsync(string code, int? excludeId = null)
        {
            var query = _context.ItemConditions.Where(x => x.ItemConditionCode == code);
            
            if (excludeId.HasValue)
            {
                query = query.Where(x => x.ItemConditionID != excludeId.Value);
            }
            
            return await query.AnyAsync();
        }
    }
}

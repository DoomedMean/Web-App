using JC.Server.Data;
using JC.Server.Models;
using Microsoft.EntityFrameworkCore;

namespace JC.Server.Modules.Master.PurchaseOrderTypes
{
    public class PurchaseOrderTypeRepository : IPurchaseOrderTypeRepository
    {
        private readonly AppDbContext _context;

        public PurchaseOrderTypeRepository(AppDbContext context)
        {
            _context = context;
        }

        public async Task<IEnumerable<PurchaseOrderType>> GetAllAsync(bool isMasterPage = false)
        {
            return isMasterPage ? await _context.PurchaseOrderTypes.ToListAsync() : await _context.PurchaseOrderTypes.Where(x => x.isActive).ToListAsync();
        }

        public async Task<PurchaseOrderType?> GetByIdAsync(int id)
        {
            return await _context.PurchaseOrderTypes
                .FirstOrDefaultAsync(x => x.PurchaseOrderTypeID == id);
        }

        public async Task<PurchaseOrderType?> GetByCodeAsync(string code)
        {
            return await _context.PurchaseOrderTypes
                .FirstOrDefaultAsync(x => x.PurchaseOrderTypeCode == code);
        }

        public async Task AddAsync(PurchaseOrderType purchaseOrderType)
        {
            _context.PurchaseOrderTypes.Add(purchaseOrderType);
            await _context.SaveChangesAsync();
        }

        public async Task UpdateAsync(PurchaseOrderType purchaseOrderType)
        {
            _context.Entry(purchaseOrderType).State = EntityState.Modified;
            await _context.SaveChangesAsync();
        }

        public async Task DeleteAsync(PurchaseOrderType entity)
        {
            _context.PurchaseOrderTypes.Remove(entity);
            await _context.SaveChangesAsync();
        }

        public async Task ToggleStatusAsync(PurchaseOrderType entity)
        {
            await _context.SaveChangesAsync();
        }

        public async Task<bool> ExistsByCodeAsync(string code, int? excludeId = null)
        {
            var query = _context.PurchaseOrderTypes.Where(x => x.PurchaseOrderTypeCode == code);
            
            if (excludeId.HasValue)
            {
                query = query.Where(x => x.PurchaseOrderTypeID != excludeId.Value);
            }
            
            return await query.AnyAsync();
        }
    }
}

using JC.Server.Data;
using JC.Server.Models;
using Microsoft.EntityFrameworkCore;

namespace JC.Server.Modules.TransactionTypes
{
    public class TransactionTypeRepository : ITransactionTypeRepository
    {
        private readonly AppDbContext _context;

        public TransactionTypeRepository(AppDbContext context)
        {
            _context = context;
        }

        public async Task<IEnumerable<TransactionType>> GetAllAsync()
        {
            return await _context.TransactionTypes
                .OrderBy(x => x.TransactionTypeName)
                .ToListAsync();
        }

        public async Task<TransactionType?> GetByIdAsync(int id)
        {
            return await _context.TransactionTypes
                .FirstOrDefaultAsync(x => x.TransactionTypeID == id);
        }

        public async Task<TransactionType?> GetByCodeAsync(string code)
        {
            return await _context.TransactionTypes
                .FirstOrDefaultAsync(x => x.TransactionTypeCode == code);
        }

        public async Task AddAsync(TransactionType transactionType)
        {
            _context.TransactionTypes.Add(transactionType);
            await _context.SaveChangesAsync();
        }

        public async Task UpdateAsync(TransactionType transactionType)
        {
            _context.Entry(transactionType).State = EntityState.Modified;
            await _context.SaveChangesAsync();
        }

        public async Task DeleteAsync(int id)
        {
            var entity = await GetByIdAsync(id);
            if (entity != null)
            {
                _context.TransactionTypes.Remove(entity);
                await _context.SaveChangesAsync();
            }
        }

        public async Task<bool> ExistsByCodeAsync(string code, int? excludeId = null)
        {
            var query = _context.TransactionTypes.Where(x => x.TransactionTypeCode == code);
            
            if (excludeId.HasValue)
            {
                query = query.Where(x => x.TransactionTypeID != excludeId.Value);
            }
            
            return await query.AnyAsync();
        }
    }
}

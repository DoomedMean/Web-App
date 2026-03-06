using JC.Server.Data;
using JC.Server.Models;
using Microsoft.EntityFrameworkCore;

namespace JC.Server.Modules.Master.ReturnTypes
{
    public class ReturnTypeRepository : IReturnTypeRepository
    {
        protected readonly AppDbContext _context;
        public ReturnTypeRepository(AppDbContext context)
        {
            _context = context;
        }

        public async Task<IEnumerable<ReturnType>> GetAllAsync(bool isMasterPage = false)
        {
            return isMasterPage ? await _context.ReturnTypes.OrderBy(a => a.ReturnTypeName).ToListAsync() : await _context.ReturnTypes.Where(a => a.isActive).OrderBy(a => a.ReturnTypeName).ToListAsync();
        }

        public async Task<ReturnType?> GetByIdAsync(int id)
        {
            var query = await _context.ReturnTypes.FindAsync(id);
            return query;
        }

        public async Task<bool> ExistsByCodeAsync(string ReturnTypeCode, int? excludeReturnTypeId = null)
        {
            var query = _context.ReturnTypes.Where(a => a.ReturnTypeCode.ToUpper() == ReturnTypeCode.ToUpper());
            
            if (excludeReturnTypeId.HasValue)
            {
                query = query.Where(a => a.ReturnTypeID != excludeReturnTypeId.Value);
            }
            
            return await query.AnyAsync();
        }

        public async Task AddAsync(ReturnType entity)
        {
            await _context.ReturnTypes.AddAsync(entity);
            await _context.SaveChangesAsync();
        }

        public async Task UpdateAsync(ReturnType entity)
        {
            _context.ReturnTypes.Update(entity);
            await _context.SaveChangesAsync();
        }
        public async Task ToggleStatusAsync(ReturnType entity)
        {
            await _context.SaveChangesAsync();
        }


        public async Task DeleteAsync(ReturnType entity)
        {
            _context.ReturnTypes.Remove(entity);
            await _context.SaveChangesAsync();
        }
    }
}

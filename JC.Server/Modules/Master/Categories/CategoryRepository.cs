using JC.Server.Data;
using JC.Server.Models;
using Microsoft.EntityFrameworkCore;

namespace JC.Server.Modules.Master.Categories
{
    public class CategoryRepository : ICategoryRepository
    {
        protected readonly AppDbContext _context;

        public CategoryRepository(AppDbContext context)
        {
            _context = context;
        }

        public async Task<IEnumerable<Category>> GetAllAsync(bool isMasterPage = false)
        {
            return isMasterPage ? await _context.Categories.OrderBy(c => c.CategoryName).ToListAsync() : await _context.Categories.OrderBy(c => c.CategoryName).Where(c => c.isActive).ToListAsync();
        }

        public async Task<Category?> GetByIdAsync(int id)
        {
            return await _context.Categories.FindAsync(id);
        }

        public async Task<Category?> GetByCodeAsync(string code)
        {
            return await _context.Categories
                .FirstOrDefaultAsync(c => c.CategoryCode.ToUpper() == code.ToUpper());
        }

        public async Task<bool> ExistsByCodeAsync(string code, int? excludeId = null)
        {
            var query = _context.Categories.Where(c => c.CategoryCode.ToUpper() == code.ToUpper());
            
            if (excludeId.HasValue)
            {
                query = query.Where(c => c.CategoryID != excludeId.Value);
            }
            
            return await query.AnyAsync();
        }

        public async Task AddAsync(Category entity)
        {
            await _context.Categories.AddAsync(entity);
            await _context.SaveChangesAsync();
        }

        public async Task UpdateAsync(Category entity)
        {
            _context.Categories.Update(entity);
            await _context.SaveChangesAsync();
        }

        public async Task DeleteAsync(Category entity)
        {
            _context.Categories.Remove(entity);
            await _context.SaveChangesAsync();
        }

        public async Task ToggleStatusAsync(Category entity)
        {
            await _context.SaveChangesAsync();
        }
    }
}

using JC.Server.Data;
using JC.Server.Models;
using Microsoft.EntityFrameworkCore;

namespace JC.Server.Modules.ProductUoMs
{
    public class ProductUoMRepository : IProductUoMRepository
    {
        protected readonly AppDbContext _context;

        public ProductUoMRepository(AppDbContext context)
        {
            _context = context;
        }

        public async Task<ProductUoM?> ExistsAsync(int productID, int uomID)
        {
            return await _context.ProductUoMs
                .FirstOrDefaultAsync(p => p.ProductID == productID && p.UomID == uomID);
        }

        public async Task AddAsync(ProductUoM entity)
        {
            await _context.ProductUoMs.AddAsync(entity);
            await _context.SaveChangesAsync();
        }

        public async Task DeleteAsync(ProductUoM entity)
        {
            await _context.ProductUoMs.Remove(entity);
            await _context.SaveChangesAsync();
        }

        public async Task UpdateAsync(ProductUoM entity)
        {
            _context.ProductUoMs.Update(entity);
            await _context.SaveChangesAsync();
        }
    }
}

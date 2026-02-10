using JC.Server.Data;
using JC.Server.Models;
using Microsoft.EntityFrameworkCore;

namespace JC.Server.Modules.Products
{
    public class ProductRepository : IProductRepository
    {
        protected readonly AppDbContext _context;
        
        public ProductRepository(AppDbContext context)
        {
            _context = context;
        }

        public async Task<IEnumerable<Product>> GetAllAsync()
        {
            return await _context.Products.ToListAsync();
        }

        public async Task<Product?> GetByIdAsync(int id)
        {
            var product = await _context.Products.FirstOrDefaultAsync(p => p.ProductID == id);
            return product;
        }

        public async Task AddAsync(Product entity)
        {
            await _context.Products.AddAsync(entity);
            await _context.SaveChangesAsync();
        }

        public async Task DeleteAsync(int id)
        {
            var product = await _context.Products.FindAsync(id);
            if (product != null)
            {
                _context.Products.Remove(product);
                await _context.SaveChangesAsync();
            }
        }

        public async Task UpdateAsync(Product entity)
        {
            _context.Products.Update(entity);
            await _context.SaveChangesAsync();
        }

        public async Task<bool> ExistsByCodeAsync(string productCode, int? excludeProductId = null)
        {
            var query = _context.Products.Where(p => p.ProductCode.ToLower() == productCode.ToLower());
            
            if (excludeProductId.HasValue)
            {
                query = query.Where(p => p.ProductID != excludeProductId.Value);
            }
            
            return await query.AnyAsync();
        }

        public async Task<bool> ExistsByBarcodeAsync(string barcode, int? excludeProductId = null)
        {
            if (string.IsNullOrWhiteSpace(barcode))
                return false;
                
            var query = _context.Products.Where(p => p.Barcode != null && p.Barcode.ToLower() == barcode.ToLower());
            
            if (excludeProductId.HasValue)
            {
                query = query.Where(p => p.ProductID != excludeProductId.Value);
            }
            
            return await query.AnyAsync();
        }
    }
}

using JC.Server.Data;
using JC.Server.Models;
using Microsoft.EntityFrameworkCore;

namespace JC.Server.Modules.Master.Products
{
    public class ProductRepository : IProductRepository
    {
        protected readonly AppDbContext _context;

        public ProductRepository(AppDbContext context)
        {
            _context = context;
        }

        public async Task<IEnumerable<Product>> GetAllAsync(bool isMasterPage = false)
        {
            return isMasterPage ?
                await _context.Products.AsNoTracking()
                                .Include(p => p.Category)
                                .Include(p => p.BaseUom)
                                .Include(p => p.ProductUoMs.Where(pu => pu.Uom.isActive))
                                    .ThenInclude(p => p.Uom)
                                .ToListAsync()
                : await _context.Products.AsNoTracking()
                                .Include(p => p.Category)
                                .Include(p => p.BaseUom)
                                .Include(p => p.ProductUoMs.Where(pu => pu.Uom.isActive))
                                    .ThenInclude(p => p.Uom)
                                .Include(p => p.ProductImages.Where(pi => pi.isPrimary))
                                .Where(p => p.isActive)
                                .ToListAsync();
        }

        public async Task<IEnumerable<Product>> GetAllListNameAsync()
        {
            var product = await _context.Products.AsNoTracking().Where(p => p.isActive).ToListAsync();
            return product;
        }

        public async Task<Product?> GetByIdAsync(int id)
        {
            var product = await _context.Products
                .Include(p => p.Category)
                .Include(p => p.BaseUom)
                .Include(p => p.ProductUoMs.Where(pu => pu.Uom.isActive))
                .ThenInclude(pu => pu.Uom)
                .Include(p => p.ProductImages)
                .FirstOrDefaultAsync(p => p.ProductID == id);
            return product;
        }

        public async Task AddAsync(Product entity)
        {
            await _context.Products.AddAsync(entity);
        }

        public Task UpdateAsync(Product entity)
        {
            _context.Products.Update(entity);
            return Task.CompletedTask;
        }

        public Task DeleteAsync(Product entity)
        {
            _context.Products.Remove(entity);
            return Task.CompletedTask;
        }

        public async Task<decimal> GetCFAsync(int productID, int uomID)
        {
            var product = await _context.Products.Include(p => p.ProductUoMs).AsNoTracking().Where(p => p.isActive && p.ProductID == productID).FirstOrDefaultAsync();
            if (product == null) return 0;

            var uom = product.ProductUoMs.FirstOrDefault(pu => pu.UomID == uomID);
            return uom?.ConversionFactor ?? 0;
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

        public async Task DeleteProductImageAsync(ProductImage image)
        {
            _context.ProductImages.Remove(image);
        }

        public async Task<Product?> GetByCodeAsync(string code)
        {
            return await _context.Products
                    .Include(p => p.Category)
                    .Include(p => p.BaseUom)
                    .Include(p => p.ProductUoMs.Where(pu => pu.Uom.isActive))
                    .ThenInclude(pu => pu.Uom)
                    .Include(p => p.ProductImages)
                    .FirstOrDefaultAsync(c => c.ProductCode.ToUpper() == code.ToUpper());
        }

        public async Task<IEnumerable<Product>> GetProductByPageAsync(int page = 1, int pageSize = 20, string? search = null, int? categoryID = null)
        {
            var query = _context.Products.AsNoTracking()
                .Include(p => p.Category)
                .Include(p => p.ProductUoMs.Where(pu => pu.Uom.isActive))
                    .ThenInclude(p => p.Uom)
                .Include(p => p.ProductImages.Where(pi => pi.isPrimary))
                .Where(p => p.isActive);

            // Filter by category
            if (categoryID != null && categoryID > 0)
            {
                query = query.Where(p => p.Category.CategoryID == categoryID);
            }

            // Filter by search (product code or name)
            if (!string.IsNullOrWhiteSpace(search))
            {
                query = query.Where(p => p.ProductName.Contains(search));
            }

            // Apply pagination
            var products = await query
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .ToListAsync();

            return products;
        }
    }
}

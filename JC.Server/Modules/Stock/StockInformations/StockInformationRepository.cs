using JC.Server.Data;
using JC.Server.Models;
using Microsoft.EntityFrameworkCore;
using System.Globalization;
using static JC.Server.Shared.DTOs.Pagination;

namespace JC.Server.Modules.Stock.StockInformation
{
    public class StockInformationRepository : IStockInformationRepository
    {
        protected readonly AppDbContext _context;

        public StockInformationRepository(AppDbContext context, ILogger<StockInformationRepository> logger)
        {
            _context = context;
        }

        public async Task<IEnumerable<ProductStock>> GetAllAsync()
        {
            var query = await _context.ProductStocks.AsNoTracking().Include(a => a.Product).Include(a => a.Location).ToListAsync();
            return query;
        }

        public async Task<PaginationResult<ProductStock>> GetByPageAsync(
            int page, int pageSize, string? searchTerm, int locationID = 1
            )
        {
            var query = _context.ProductStocks.AsNoTracking()
                                    .Include(a => a.Location)
                                    .Include(a => a.Product)
                                    .Include(a => a.Product)
                                        .ThenInclude(a => a.BaseUom)
                                    .Where(q => q.LocationID == locationID)
                                    .AsQueryable();

            if (!string.IsNullOrWhiteSpace(searchTerm))
            {
                query = query.Where(q => q.Product.ProductCode.Contains(searchTerm) || q.Product.ProductName.Contains(searchTerm));

            }

            var countfinalquery = await query.CountAsync();

            var finalquery = await query.OrderBy(a => a.Product.ProductName)
                                        .Skip((page - 1) * pageSize)
                                        .Take(pageSize)
                                        .ToListAsync();

            return new PaginationResult<ProductStock>
            {
                TotalCount = countfinalquery,
                Items = finalquery,
                Page = page,
                PageSize = pageSize
            };
        }

        public async Task<ProductStock?> GetAvailableStockAsync(int locationID, int productID)
        {
            var query = await _context.ProductStocks.AsNoTracking()
                                .FirstOrDefaultAsync(a => a.LocationID == locationID && a.ProductID == productID);
            return query;
        }
    }
}

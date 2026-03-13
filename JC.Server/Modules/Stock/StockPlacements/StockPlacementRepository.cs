using JC.Server.Data;
using JC.Server.Models;
using Microsoft.EntityFrameworkCore;
using static JC.Server.Shared.DTOs.Pagination;

namespace JC.Server.Modules.Stock.StockPlacements
{
    public class StockPlacementRepository : IStockPlacementRepository
    {
        protected readonly AppDbContext _context;

        public StockPlacementRepository(AppDbContext context, ILogger<StockPlacementRepository> logger)
        {
            _context = context;
        }

        public async Task<IEnumerable<StockPlacement>> GetAllAsync()
        {
            var query = await _context.StockPlacements.AsNoTracking()
                                .Include(a => a.Product)
                                .Include(a => a.Location)
                                .Include(a => a.Bin)
                                .ToListAsync();
            return query;
        }

        public async Task<PaginationResult<StockPlacement>> GetByPageAsync(
            int page, int pageSize, string? searchTerm, int binID, int locationID = 1
            )
        {
            var query = _context.StockPlacements.AsNoTracking()
                                    .Include(a => a.Location)
                                    .Include(a => a.Bin)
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

            return new PaginationResult<StockPlacement>
            {
                TotalCount = countfinalquery,
                Items = finalquery,
                Page = page,
                PageSize = pageSize
            };
        }

        public async Task<StockPlacement?> GetAvailableStockAsync(int binID, int locationID, int productID)
        {
            var query = await _context.StockPlacements.AsNoTracking()
                                .FirstOrDefaultAsync(a => a.BinID == binID && a.LocationID == locationID && a.ProductID == productID);
            return query;
        }
    }
}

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

        private async Task<int> GetTotalStockInBinsAsync(int locationID, int productID, int? excludeBinID = null)
        {
            var query = _context.StockPlacements.AsNoTracking()
                .Where(sp => sp.LocationID == locationID && sp.ProductID == productID);

            if (excludeBinID.HasValue)
            {
                query = query.Where(sp => sp.BinID != excludeBinID.Value);
            }

            return await query.SumAsync(sp => (int?)sp.QtyBase) ?? 0;
        }

        private async Task<int> GetProductStockAsync(int locationID, int productID)
        {
            var productStock = await _context.ProductStocks.AsNoTracking()
                .FirstOrDefaultAsync(ps => ps.LocationID == locationID && ps.ProductID == productID);

            return productStock?.Stock ?? 0;
        }

        public async Task<(int TotalStock, int StockInBins, int Available)> GetStockInfoAsync(
            int locationID, int productID, int? excludeBinID = null)
        {
            var totalStock = await GetProductStockAsync(locationID, productID);
            var stockInBins = await GetTotalStockInBinsAsync(locationID, productID, excludeBinID);
            var available = totalStock - stockInBins;

            return (totalStock, stockInBins, available);
        }

        public async Task<StockPlacement> CreateAsync(StockPlacement entity)
        {
            // Get total stock available in ProductStock
            var totalProductStock = await GetProductStockAsync(entity.LocationID, entity.ProductID);

            if (totalProductStock <= 0)
            {
                throw new InvalidOperationException($"Product tidak memiliki stock di location ini. Stock tersedia: 0");
            }

            // Check if stock placement already exists
            var existing = await _context.StockPlacements
                .Include(sp => sp.Bin)
                .Include(sp => sp.Product)
                .FirstOrDefaultAsync(sp => sp.BinID == entity.BinID 
                    && sp.LocationID == entity.LocationID 
                    && sp.ProductID == entity.ProductID);

            // ❌ Prevent duplicate - throw error if already exists
            if (existing != null)
            {
                throw new InvalidOperationException(
                    $"Stock placement sudah ada. " +
                    $"Product '{existing.Product.ProductName}' sudah ada di Bin '{existing.Bin.BinName}' dengan quantity {existing.QtyBase}. " +
                    $"Gunakan fitur UPDATE jika ingin mengubah quantity."
                );
            }

            // Get total stock in all bins
            var totalInOtherBins = await GetTotalStockInBinsAsync(
                entity.LocationID, 
                entity.ProductID
            );

            // Calculate new total after this operation
            var newTotal = totalInOtherBins + entity.QtyBase;

            // Validate: new total should not exceed product stock
            if (newTotal > totalProductStock)
            {
                var availableToPlace = totalProductStock - totalInOtherBins;
                throw new InvalidOperationException(
                    $"Quantity melebihi stock tersedia. " +
                    $"Total stock: {totalProductStock}, " +
                    $"Stock di bin lain: {totalInOtherBins}, " +
                    $"Maksimal bisa ditambah: {availableToPlace}"
                );
            }

            // Create new stock placement
            entity.UpdatedAt = DateTime.UtcNow;
            _context.StockPlacements.Add(entity);
            await _context.SaveChangesAsync();

            return await _context.StockPlacements
                .Include(sp => sp.Bin)
                .Include(sp => sp.Location)
                .Include(sp => sp.Product)
                .FirstAsync(sp => sp.BinID == entity.BinID 
                    && sp.LocationID == entity.LocationID 
                    && sp.ProductID == entity.ProductID);
        }

        public async Task<StockPlacement> UpdateAsync(StockPlacement entity)
        {
            var existing = await _context.StockPlacements
                .FirstOrDefaultAsync(sp => sp.BinID == entity.BinID 
                    && sp.LocationID == entity.LocationID 
                    && sp.ProductID == entity.ProductID);

            if (existing == null)
            {
                throw new InvalidOperationException("Stock placement not found");
            }

            // Get total stock available in ProductStock
            var totalProductStock = await GetProductStockAsync(entity.LocationID, entity.ProductID);

            if (totalProductStock <= 0)
            {
                throw new InvalidOperationException($"Product tidak memiliki stock di location ini. Stock tersedia: 0");
            }

            // Get total stock in other bins (excluding current bin)
            var totalInOtherBins = await GetTotalStockInBinsAsync(
                entity.LocationID, 
                entity.ProductID, 
                entity.BinID
            );

            // Calculate new total if we update to the new quantity
            var newTotal = totalInOtherBins + entity.QtyBase;

            // Validate: new total should not exceed product stock
            if (newTotal > totalProductStock)
            {
                var availableToPlace = totalProductStock - totalInOtherBins;
                throw new InvalidOperationException(
                    $"Quantity melebihi stock tersedia. " +
                    $"Total stock: {totalProductStock}, " +
                    $"Stock di bin lain: {totalInOtherBins}, " +
                    $"Maksimal untuk bin ini: {availableToPlace}"
                );
            }

            existing.QtyBase = entity.QtyBase;
            existing.UpdatedAt = DateTime.UtcNow;
            await _context.SaveChangesAsync();

            return await _context.StockPlacements
                .Include(sp => sp.Bin)
                .Include(sp => sp.Location)
                .Include(sp => sp.Product)
                .FirstAsync(sp => sp.BinID == existing.BinID 
                    && sp.LocationID == existing.LocationID 
                    && sp.ProductID == existing.ProductID);
        }
    }
}

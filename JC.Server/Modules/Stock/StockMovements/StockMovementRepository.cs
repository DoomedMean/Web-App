using JC.Server.Data;
using JC.Server.Models;
using Microsoft.EntityFrameworkCore;
using static JC.Server.Shared.DTOs.Pagination;

namespace JC.Server.Modules.Stock.StockMovements
{
    public class StockMovementRepository : IStockMovementRepository
    {
        private readonly AppDbContext _context;

        public StockMovementRepository(AppDbContext context)
        {
            _context = context;
        }

        public async Task<IEnumerable<StockMovement>> GetAllAsync()
        {
            var query = await _context.StockMovements
                .AsNoTracking()
                .Include(sm => sm.Location)
                .Include(sm => sm.Product)
                .OrderByDescending(sm => sm.CreatedAt)
                .Take(1000) // Limit untuk performance
                .ToListAsync();

            return query;
        }

        public async Task<PaginationResult<StockMovement>> GetByPageAsync(
            int page, int pageSize, string? searchTerm, int? locationId,
            int? transactionTypeId, DateTime? dateFrom, DateTime? dateTo)
        {
            var query = _context.StockMovements
                .AsNoTracking()
                .Include(sm => sm.Location)
                .Include(sm => sm.Product)
                .AsQueryable();

            // Apply filters
            if (locationId.HasValue)
                query = query.Where(sm => sm.LocationID == locationId.Value);

            if (transactionTypeId.HasValue)
                query = query.Where(sm => sm.TransactionTypeID == transactionTypeId.Value);

            if (dateFrom.HasValue)
                query = query.Where(sm => sm.CreatedAt >= dateFrom.Value);

            if (dateTo.HasValue)
            {
                var endDate = dateTo.Value.AddDays(1).AddSeconds(-1);
                query = query.Where(sm => sm.CreatedAt <= endDate);
            }

            if (!string.IsNullOrWhiteSpace(searchTerm))
            {
                query = query.Where(sm =>
                    sm.TransactionNo.Contains(searchTerm) ||
                    sm.Product.ProductCode.Contains(searchTerm) ||
                    sm.Product.ProductName.Contains(searchTerm));
            }

            var totalCount = await query.CountAsync();

            var items = await query
                .OrderByDescending(sm => sm.CreatedAt)
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .ToListAsync();

            return new PaginationResult<StockMovement>
            {
                Items = items,
                TotalCount = totalCount,
                Page = page,
                PageSize = pageSize
            };
        }
    }
}

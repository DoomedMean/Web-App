using JC.Server.Models;
using JC.Server.Shared.Interfaces;
using static JC.Server.Shared.DTOs.Pagination;

namespace JC.Server.Modules.Stock.StockAdjustments
{
    public interface IStockAdjustmentRepository : IGenericRepository<StockAdjustment>
    {
        Task<PaginationResult<StockAdjustment>> GetByPageAsync(int page, int pageSize, string? searchTerm,
            int? locationID, DateTime? adjustmentDateFrom, DateTime? adjustmentDateTo);
        Task<bool> ExistsByNoAsync(string stockAdjustmenttNo, int? excludeId = null);
    }
}

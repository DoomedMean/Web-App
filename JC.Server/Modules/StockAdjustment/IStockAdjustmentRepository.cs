using JC.Server.Data;
using JC.Server.Models;
using static JC.Server.Data.GenericClass;

namespace JC.Server.Modules.StockAdjustments
{
    public interface IStockAdjustmentRepository : IGenericRepository<StockAdjustment>
    {
        Task<PaginationResult<StockAdjustment>> GetByPageAsync(int page, int pageSize, string? searchTerm,
            int? locationID, DateTime? adjustmentDateFrom, DateTime? adjustmentDateTo);
        Task<bool> ExistsByNoAsync(string stockAdjustmenttNo, int? excludeId = null);
    }
}

using JC.Server.Models;
using static JC.Server.Shared.DTOs.Pagination;

namespace JC.Server.Modules.Stock.StockMovements
{
    public interface IStockMovementRepository
    {
        Task<IEnumerable<StockMovement>> GetAllAsync();
        Task<PaginationResult<StockMovement>> GetByPageAsync(
            int page, int pageSize, string? searchTerm, int? locationId, 
            int? transactionTypeId, DateTime? dateFrom, DateTime? dateTo);
    }
}

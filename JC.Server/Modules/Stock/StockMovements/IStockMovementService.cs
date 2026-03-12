using static JC.Server.Shared.DTOs.Pagination;

namespace JC.Server.Modules.Stock.StockMovements
{
    public interface IStockMovementService
    {
        Task<IEnumerable<StockMovementDto>> GetAllAsync();
        Task<PaginationResult<StockMovementDto>> GetByPageAsync(StockMovementFilterRequest request);
    }
}

using static JC.Server.Shared.DTOs.Pagination;

namespace JC.Server.Modules.Stock.StockPlacements
{
    public interface IStockPlacementService
    {
        Task<IEnumerable<StockPlacementDto>> GetAllAsync();
        Task<PaginationResult<StockPlacementDto>> GetByPageAsync(StockPlacementFilterRequest request);
    }
}
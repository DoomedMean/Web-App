using static JC.Server.Shared.DTOs.Pagination;

namespace JC.Server.Modules.Stock.StockPlacements
{
    public interface IStockPlacementService
    {
        Task<IEnumerable<StockPlacementDto>> GetAllAsync();
        Task<PaginationResult<StockPlacementDto>> GetByPageAsync(StockPlacementFilterRequest request);
        Task<StockPlacementCreateResponse> CreateAsync(CreateStockPlacementDto dto);
        Task<StockPlacementCreateResponse> UpdateAsync(UpdateStockPlacementDto dto);
        Task<StockInfoDto> GetStockInfoAsync(int locationID, int productID, int? binID = null);
    }
}
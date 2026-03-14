using JC.Server.Models;
using static JC.Server.Shared.DTOs.Pagination;

namespace JC.Server.Modules.Stock.StockPlacements
{
    public interface IStockPlacementRepository
    {
        Task<IEnumerable<StockPlacement>> GetAllAsync();
        Task<PaginationResult<StockPlacement>> GetByPageAsync(
            int page, int pageSize, string? searchTerm,
            int binID, int locationID
            );
        Task<StockPlacement?> GetAvailableStockAsync(int binID, int locationID, int productID);
        Task<StockPlacement> CreateAsync(StockPlacement entity);
        Task<StockPlacement> UpdateAsync(StockPlacement entity);
        Task<(int TotalStock, int StockInBins, int Available)> GetStockInfoAsync(int locationID, int productID, int? excludeBinID = null);
    }
}
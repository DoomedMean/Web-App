using JC.Server.Data;
using JC.Server.Models;
using static JC.Server.Shared.DTOs.Pagination;

namespace JC.Server.Modules.Stock.StockInformation
{
    public interface IStockInformationRepository
    {
        Task<IEnumerable<ProductStock>> GetAllAsync();
        Task<PaginationResult<ProductStock>> GetByPageAsync(
            int page, int pageSize, string? searchTerm, int locationID
            );
        Task<ProductStock?> GetAvailableStockAsync(int locationID, int productID);
    }
}

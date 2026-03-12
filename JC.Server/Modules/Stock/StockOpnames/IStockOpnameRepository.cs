using JC.Server.Models;
using JC.Server.Shared.Interfaces;
using static JC.Server.Shared.DTOs.Pagination;

namespace JC.Server.Modules.Stock.StockOpnames
{
    public interface IStockOpnameRepository : IGenericRepository<StockOpname>
    {
        Task<PaginationResult<StockOpname>> GetByPageAsync(int page, int pageSize, string? searchTerm,
            int? locationID, DateTime? dateFrom, DateTime? dateTo);
        Task<bool> ExistsByNoAsync(string stockOpnameNo, int? excludeId = null);
    }
}

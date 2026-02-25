using JC.Server.Data;
using JC.Server.Models;
using static JC.Server.Data.GenericClass;

namespace JC.Server.Modules.StockInformations
{
    public interface IStockInformationRepository
    {
        Task<IEnumerable<ProductStock>> GetAllAsync();
        Task<PaginationResult<ProductStock>> GetByPageAsync(
            int page, int pageSize, string? searchTerm, int locationID
            );
    }
}

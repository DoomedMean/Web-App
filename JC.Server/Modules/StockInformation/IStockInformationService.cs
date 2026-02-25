
using static JC.Server.Data.GenericClass;

namespace JC.Server.Modules.StockInformations
{
    public interface IStockInformationService
    {
        Task<IEnumerable<StockInformationDto>> GetAllAsync();
        Task<PaginationResult<StockInformationDto>> GetByPageAsync(StockInformationFilterRequest request);
    }
}

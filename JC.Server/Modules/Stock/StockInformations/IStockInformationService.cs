using static JC.Server.Shared.DTOs.Pagination;

namespace JC.Server.Modules.Stock.StockInformation
{
    public interface IStockInformationService
    {
        Task<IEnumerable<StockInformationDto>> GetAllAsync();
        Task<PaginationResult<StockInformationDto>> GetByPageAsync(StockInformationFilterRequest request);
    }
}

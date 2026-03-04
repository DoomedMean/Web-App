
using static JC.Server.Data.GenericClass;

namespace JC.Server.Modules.StockAdjustments
{
    public interface IStockAdjustmentService
    {
        Task<IEnumerable<StockAdjustmentDto>> GetAllAsync();
        Task<PaginationResult<StockAdjustmentDto>> GetByPageAsync(StockAdjustmentFilterRequest request);
        Task<StockAdjustmentDto?> GetByIdAsync(int id);
        Task<StockAdjustmentDto> CreateAsync(CreateStockAdjustmentDto dto);
        Task UpdateAsync(int id, UpdateStockAdjustmentDto dto);
        Task DeleteAsync(int id);
    }
}

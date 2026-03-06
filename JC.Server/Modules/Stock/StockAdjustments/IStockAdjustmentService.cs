using JC.Server.Shared.Interfaces;
using static JC.Server.Shared.DTOs.Pagination;

namespace JC.Server.Modules.Stock.StockAdjustments
{
    public interface IStockAdjustmentService : IGenericService<StockAdjustmentDto, CreateStockAdjustmentDto, StockAdjustmentFilterRequest>
    {

    }
}

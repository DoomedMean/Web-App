
using static JC.Server.Data.GenericClass;

namespace JC.Server.Modules.SalesOrders
{
    public interface ISalesOrderService
    {
        Task<IEnumerable<SalesOrderDto>> GetAllAsync();
        Task<PaginationResult<SalesOrderDto>> GetByPageAsync(SalesOrderFilterRequest request);
        Task<SalesOrderDto?> GetByIdAsync(int id);
        Task<SalesOrderDto> CreateAsync(CreateSalesOrderDto dto);
        Task UpdateAsync(int id, UpdateSalesOrderDto dto);
        Task DeleteAsync(int id);
        Task<IEnumerable<SalesOrderDto>> GetAvailableSOsAsync();
    }
}

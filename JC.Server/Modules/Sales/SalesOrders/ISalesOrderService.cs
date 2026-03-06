using JC.Server.Shared.Interfaces;
using static JC.Server.Shared.DTOs.Pagination;

namespace JC.Server.Modules.Sales.SalesOrders
{
    public interface ISalesOrderService : IGenericService<SalesOrderDto, CreateSalesOrderDto, SalesOrderFilterRequest>
    {
        Task UpdateAsync(int id, UpdateSalesOrderDto dto);
        Task<IEnumerable<SalesOrderDto>> GetAvailableSOsAsync();
    }
}

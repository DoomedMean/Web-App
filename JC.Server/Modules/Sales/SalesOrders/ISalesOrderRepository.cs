using JC.Server.Models;
using JC.Server.Shared.Interfaces;
using static JC.Server.Shared.DTOs.Pagination;

namespace JC.Server.Modules.Sales.SalesOrders
{
    public interface ISalesOrderRepository : IGenericRepository<SalesOrder>
    {
        Task<PaginationResult<SalesOrder>> GetByPageAsync(int page, int pageSize, string? searchTerm,
            int customerID, string? status, DateTime? orderDateFrom, DateTime? orderDateTo);
        Task<bool> ExistsByNoAsync(string salesOrderNo, int? excludeId = null);
        Task<IEnumerable<SalesOrder>> GetAvailableSOsAsync();
        Task UpdateAsync (SalesOrder salesOrder);
    }
}

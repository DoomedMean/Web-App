using JC.Server.Data;
using JC.Server.Models;
using static JC.Server.Data.GenericClass;

namespace JC.Server.Modules.SalesOrders
{
    public interface ISalesOrderRepository : IGenericRepository<SalesOrder>
    {
        Task<PaginationResult<SalesOrder>> GetByPageAsync(int page, int pageSize, string? searchTerm,
            int customerID, string? status, DateTime? orderDateFrom, DateTime? orderDateTo);
        Task<bool> ExistsByNoAsync(string salesOrderNo, int? excludeId = null);
        Task<IEnumerable<SalesOrder>> GetAvailableSOsAsync();
    }
}

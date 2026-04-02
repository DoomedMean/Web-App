using JC.Server.Models;
using JC.Server.Shared.Interfaces;
using static JC.Server.Shared.DTOs.Pagination;

namespace JC.Server.Modules.Sales.CustomerOrders
{
    public interface ICustomerOrderRepository 
    {
        Task AddAsync(StoreCustomerOrder entity, string StoreCustomerAccountName);
        Task<IEnumerable<StoreCustomerOrder>?> GetAllOrderByCustomerIdAsync(int customerID);
        Task<bool> ExistsByNoAsync(string salesOrderNo, int? excludeId = null);
        Task UpdateAsync (SalesOrder salesOrder);
        Task<IEnumerable<StoreCustomerOrder>?> GetAllOrderAsync();
    }
}

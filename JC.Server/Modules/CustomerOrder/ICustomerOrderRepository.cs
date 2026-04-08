using JC.Server.Models;
using JC.Server.Shared.Interfaces;
using static JC.Server.Shared.DTOs.Pagination;

namespace JC.Server.Modules.Sales.CustomerOrders
{
    public interface ICustomerOrderRepository 
    {
        Task AddAsync(StoreCustomerOrder entity, string StoreCustomerAccountName, Guid StoreCustomerAccountID);
        Task<IEnumerable<StoreCustomerOrder>?> GetAllOrderByCustomerIdAsync(int customerID);
        Task<IEnumerable<StoreCustomerOrder>?> GetAllOrderAsync();
        Task<StoreCustomerOrder?> GetStoreCustomerOrderById(int StoreCustomerOrderID);
        Task<StoreCustomerOrder?> GetStoreCustomerOrderByTransactionNo(int StoreCustomerID, string TransactionNo);
        Task UpdateAsync(StoreCustomerOrder entity);
        Task<(bool Success, string? InsufficientItemsJson)> DeductStockAsync(int storeCustomerOrderID, int locationID, string updatedBy);
    }
}

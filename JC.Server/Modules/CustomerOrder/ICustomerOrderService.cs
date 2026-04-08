using JC.Server.Shared.Interfaces;
using static JC.Server.Shared.DTOs.Pagination;

namespace JC.Server.Modules.Sales.CustomerOrders
{
    public interface ICustomerOrderService
    {
        Task<CustomerOrderDto> CreateAsync(CreateCustomerOrderDto dto);
        Task<CustomerOrderDto> CreateAdminOrderAsync(CreateAdminOrderDto dto);
        Task<StockDeductionResult> UpdateOrderAsync(string StoreCustomerID, string TransactionNo, string Status);
        Task<IEnumerable<CustomerOrderDto>> GetAllOrderByIdAsync(string CustomerAccountID);
        Task<IEnumerable<CustomerOrderDto>> GetAllOrdersAsync();
        Task<CustomerOrderDto?> GetOrderByIdAsync(int StoreCustomerOrderID);
    }
}

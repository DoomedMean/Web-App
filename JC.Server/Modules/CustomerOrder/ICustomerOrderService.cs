using JC.Server.Shared.Interfaces;
using static JC.Server.Shared.DTOs.Pagination;

namespace JC.Server.Modules.Sales.CustomerOrders
{
    public interface ICustomerOrderService
    {
        Task<CustomerOrderDto> CreateAsync(CreateCustomerOrderDto dto);
        Task<IEnumerable<CustomerOrderDto>> GetAllOrderByIdAsync(string CustomerAccountID);
    }
}

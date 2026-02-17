using JC.Server.Data;
using JC.Server.Models;

namespace JC.Server.Modules.Customers
{
    public interface ICustomerRepository : IGenericMasterRepository<Customer>
    {
        Task ToggleStatusAsync(Customer entity);
        Task<bool> ExistsByNameAsync(string customerName, int? excludeCustomerId = null);
    }
}

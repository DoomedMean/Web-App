using JC.Server.Shared.Interfaces;
using JC.Server.Models;

namespace JC.Server.Modules.Master.Customers
{
    public interface ICustomerRepository : IGenericMasterRepository<Customer>
    {
        Task ToggleStatusAsync(Customer entity);
        Task<bool> ExistsByNameAsync(string customerName, int? excludeCustomerId = null);
    }
}

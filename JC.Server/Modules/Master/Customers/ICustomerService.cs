using JC.Server.Shared.Interfaces;

namespace JC.Server.Modules.Master.Customers
{
    public interface ICustomerService :IGenericMasterService<CustomerDto, CreateCustomerDto, UpdateCustomerDto>
    {
        Task ToggleStatusAsync(int id);
    }
}

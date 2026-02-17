using JC.Server.Data;

namespace JC.Server.Modules.Customers
{
    public interface ICustomerService :IGenericMasterService<CustomerDto, CreateCustomerDto, UpdateCustomerDto>
    {
        Task ToggleStatusAsync(int id);
    }
}

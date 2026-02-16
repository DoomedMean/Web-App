namespace JC.Server.Modules.Customers
{
    public interface ICustomerService
    {
        Task<IEnumerable<CustomerDto>> GetAllAsync(bool isMasterPage = false);
        Task<CustomerDto?> GetByIdAsync(int id);
        Task<CustomerDto> CreateAsync(CreateCustomerDto dto);
        Task UpdateAsync(int id, UpdateCustomerDto dto);
        Task DeleteAsync(int id);
    }
}

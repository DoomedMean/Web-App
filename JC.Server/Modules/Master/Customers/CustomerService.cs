using JC.Server.Models;
using JC.Server.Services;
using System.ComponentModel.DataAnnotations;

namespace JC.Server.Modules.Master.Customers
{
    public class CustomerService : ICustomerService
    {
        private readonly ICustomerRepository _repo;
        private readonly ICurrentUserService _currentUser;

        public CustomerService(ICustomerRepository repo, ICurrentUserService currentUser)
        {
            _repo = repo;
            _currentUser = currentUser;
        }

        public async Task<IEnumerable<CustomerDto>> GetAllAsync(bool isMasterPage = false)
        {
            var customers = await _repo.GetAllAsync(isMasterPage);
            return customers.Select(MapToDto);
        }

        public async Task<CustomerDto?> GetByIdAsync(int id)
        {
            var customer = await _repo.GetByIdAsync(id);
            if (customer == null) return null;
            return MapToDto(customer);
        }

        public async Task<CustomerDto> CreateAsync(CreateCustomerDto dto)
        {
            var customerName = dto.CustomerName.Trim();

            if (string.IsNullOrWhiteSpace(customerName))
                throw new ValidationException("Customer Name cannot be empty.");

            // Check if customer name already exists
            if (await _repo.ExistsByNameAsync(customerName))
            {
                throw new InvalidOperationException($"Customer with name '{customerName}' already exists");
            }

            var now = DateTime.UtcNow;
            var customer = new Customer
            {
                CustomerName = customerName,
                Description = dto.Description?.Trim(),
                isActive = dto.IsActive,
                CreatedAt = now,
                CreatedBy = _currentUser.GetCurrentUserName(),
                UpdatedAt = now,
                UpdatedBy = _currentUser.GetCurrentUserName(),
            };

            await _repo.AddAsync(customer);

            return MapToDto(customer);
        }

        public async Task UpdateAsync(int id, UpdateCustomerDto dto)
        {
            var customer = await _repo.GetByIdAsync(id);
            if (customer == null) throw new KeyNotFoundException("Customer not found");

            // Check if the new customer name already exists (excluding current customer)
            if (dto.CustomerName != null)
            {
                var newCustomerName = dto.CustomerName.Trim();

                if (string.IsNullOrWhiteSpace(newCustomerName))
                    throw new ValidationException("Customer Name cannot be empty.");

                if (newCustomerName != customer.CustomerName && await _repo.ExistsByNameAsync(newCustomerName, id))
                {
                    throw new InvalidOperationException($"Customer with name '{newCustomerName}' already exists");
                }
                customer.CustomerName = newCustomerName;
            }

            customer.Description = dto.Description?.Trim() ?? customer.Description;
            customer.isActive = dto.IsActive ?? customer.isActive;
            customer.UpdatedAt = DateTime.UtcNow;
            customer.UpdatedBy = _currentUser.GetCurrentUserName();

            await _repo.UpdateAsync(customer);
        }

        public async Task DeleteAsync(int id)
        {
            var customer = await _repo.GetByIdAsync(id);
            if (customer == null) throw new KeyNotFoundException("Customer not found");

            await _repo.DeleteAsync(customer);
        }

        public async Task ToggleStatusAsync(int id)
        {
            var entity = await _repo.GetByIdAsync(id);
            if (entity == null)
                throw new KeyNotFoundException("Customer not found");

            entity.isActive = !entity.isActive;

            await _repo.ToggleStatusAsync(entity);
        }

        private static CustomerDto MapToDto(Customer c)
        {
            return new CustomerDto
            {
                CustomerID = c.CustomerID,
                CustomerName = c.CustomerName!,
                Description = c.Description,
                isActive = c.isActive,
            };
        }        
    }
}

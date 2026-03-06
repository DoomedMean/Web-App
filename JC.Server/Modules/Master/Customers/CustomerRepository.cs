using JC.Server.Data;
using JC.Server.Models;
using Microsoft.EntityFrameworkCore;

namespace JC.Server.Modules.Master.Customers
{
    public class CustomerRepository : ICustomerRepository
    {
        protected readonly AppDbContext _context;
        public CustomerRepository(AppDbContext context)
        {
            _context = context;
        }

        public async Task<IEnumerable<Customer>> GetAllAsync(bool isMasterPage = false)
        {
            return isMasterPage ? await _context.Customers.ToListAsync() : await _context.Customers.Where(c => c.isActive).ToListAsync();
        }

        public async Task<Customer?> GetByIdAsync(int id)
        {
            var customer = await _context.Customers.FindAsync(id);
            return customer;
        }

        public async Task<bool> ExistsByCodeAsync(string customerCode, int? excludeCustomerId = null)
        {
            var query = _context.Customers.Where(c => c.CustomerCode.ToUpper() == customerCode.ToUpper());
            
            if (excludeCustomerId.HasValue)
            {
                query = query.Where(c => c.CustomerID != excludeCustomerId.Value);
            }
            
            return await query.AnyAsync();
        }

        public async Task AddAsync(Customer entity)
        {
            await _context.Customers.AddAsync(entity);
            await _context.SaveChangesAsync();
        }

        public async Task UpdateAsync(Customer entity)
        {
            _context.Customers.Update(entity);
            await _context.SaveChangesAsync();
        }
        public async Task ToggleStatusAsync(Customer entity)
        {
            await _context.SaveChangesAsync();
        }


        public async Task DeleteAsync(Customer entity)
        {
            _context.Customers.Remove(entity);
            await _context.SaveChangesAsync();
        }
    }
}

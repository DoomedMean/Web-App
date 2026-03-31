using JC.Server.Data;
using JC.Server.Models;
using Microsoft.EntityFrameworkCore;

namespace JC.Server.Modules.Auths
{
    public class AuthRepository : IAuthRepository
    {
        protected readonly AppDbContext _context;
        public AuthRepository(AppDbContext context)
        {
            _context = context;
        }
        
        public async Task<User?> GetByIdAsync(int id)
        {
            var user = await _context.Users
                .Include(u => u.Role)
                .FirstOrDefaultAsync(u => u.UserID == id);
            return user;
        }

        public async Task<User?> GetByNameAsync(string UserName)
        {
            var user = await _context.Users
                .Include(u => u.Role)
                .FirstOrDefaultAsync(u => u.UserName == UserName);
            return user;
        }

        public async Task<StoreCustomerAccount?> GetByStoreCustomerAccountByPassswordAsync(string StoreCustomerName)
        {
            var entity = await _context.StoreCustomerAccounts
                .FirstOrDefaultAsync(u => u.StoreCustomerAccountName == StoreCustomerName);
            return entity;
        }

        public async Task<StoreCustomerAccount?> GetByStoreCustomerAccountByEmailAsync(string CustomerEmail)
        {
            var entity = await _context.StoreCustomerAccounts
                .FirstOrDefaultAsync(u => u.Email == CustomerEmail);
            return entity;
        }
    }
}
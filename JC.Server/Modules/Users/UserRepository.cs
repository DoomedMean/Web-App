using JC.Server.Data;
using JC.Server.Models;
using Microsoft.EntityFrameworkCore;

namespace JC.Server.Modules.Users
{
    public class UserRepository : IUserRepository
    {
        protected readonly AppDbContext _context;
        public UserRepository(AppDbContext context)
        {
            _context = context;
        }

        #region Admin

        public async Task<IEnumerable<User>> GetAllAsync(bool isMasterPage = false)
        {
            return isMasterPage ? await _context.Users.ToListAsync() : await _context.Users.Where(u => u.isActive).ToListAsync();
        }
        public async Task<User?> GetByIdAsync(int id)
        {
            var user = await _context.Users
                .Include(u => u.Role)
                .FirstOrDefaultAsync(u => u.UserID == id);
            return user;
        }

        public async Task AddAsync(User entity)
        {
            await _context.Users.AddAsync(entity);
            await _context.SaveChangesAsync();
        }

        public async Task DeleteAsync(User entity)
        {
            _context.Users.Remove(entity);
            await _context.SaveChangesAsync();
        }

        public async Task UpdateAsync(User entity)
        {
            _context.Users.Update(entity);
            await _context.SaveChangesAsync();
        }

        public async Task<bool> ExistsByNameAsync(string userName, int? excludeUserId = null)
        {
            var query = _context.Users.Where(u => u.UserName.ToLower() == userName.ToLower());
            
            if (excludeUserId.HasValue)
            {
                query = query.Where(u => u.UserID != excludeUserId.Value);
            }
            
            return await query.AnyAsync();
        }
        #endregion

        #region Store
        public async Task<IEnumerable<StoreCustomerAccount>> GetAllStoreCustomerAccountsAsync()
        {
            return await _context.StoreCustomerAccounts.AsNoTracking()
                .Include(a => a.StoreCustomerAddresses)
                .OrderByDescending(u => u.CreatedAt)
                .ToListAsync();
        }
        public async Task AddStoreAccountAsync(StoreCustomerAccount entity)
        {
            await _context.StoreCustomerAccounts.AddAsync(entity);
            await _context.SaveChangesAsync();
        }

        public async Task UpdateStoreAccountAsync(StoreCustomerAccount entity)
        {
            _context.StoreCustomerAccounts.Update(entity);
            await _context.SaveChangesAsync();
        }
        public async Task<StoreCustomerAccount?> GetStoreCustomerAccountByGuidAsync(Guid id)
        {
            return await _context.StoreCustomerAccounts
                .Include(u => u.StoreCustomerAddresses)
                .FirstOrDefaultAsync(u => u.StoreCustomerAccountID == id);
        }
        public async Task<StoreCustomerAccount?> GetStoreCustomerAccountByIdAsync(int StoreCustomerIAccountID)
        {
            return await _context.StoreCustomerAccounts
                .Include(u => u.StoreCustomerAddresses)
                .FirstOrDefaultAsync(a => a.StoreCustomerID == StoreCustomerIAccountID);
        }
        public async Task<StoreCustomerAddress?> GetStoreCustomerAddressByIdAsync(int id)
        {
            return await _context.StoreCustomerAddresses
                .FirstOrDefaultAsync(a => a.StoreCustomerAddressID == id);
        }
        #endregion
    }
}

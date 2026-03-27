using JC.Server.Data;
using JC.Server.Models;

namespace JC.Server.Modules.Auths
{
    public interface IAuthRepository 
    {
        Task<User?> GetByNameAsync(string userName);
        Task<User?> GetByIdAsync(int userId);
        Task<StoreCustomerAccount?> GetByStoreCustomerAccountByPassswordAsync(string StoreCustomerName);
        Task<StoreCustomerAccount?> GetByStoreCustomerAccountByEmailAsync(string CustomerEmail);
    }
}

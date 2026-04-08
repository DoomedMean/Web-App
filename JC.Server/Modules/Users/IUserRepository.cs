using JC.Server.Shared.Interfaces;
using JC.Server.Models;

namespace JC.Server.Modules.Users
{
    public interface IUserRepository : IGenericMasterRepository<User>
    {
        Task<bool> ExistsByNameAsync(string userName, int? excludeUserId = null);

        #region Store
        Task<StoreCustomerAccount?> GetStoreCustomerAccountByGuidAsync(Guid id);
        Task<IEnumerable<StoreCustomerAccount>> GetAllStoreCustomerAccountsAsync();
        Task AddStoreAccountAsync(StoreCustomerAccount entity);
        Task UpdateStoreAccountAsync(StoreCustomerAccount entity);
        Task<StoreCustomerAccount?> GetStoreCustomerAccountByIdAsync(int StoreCustomerAccountID);
        Task<StoreCustomerAddress?> GetStoreCustomerAddressByIdAsync(int id);
        #endregion
    }
}

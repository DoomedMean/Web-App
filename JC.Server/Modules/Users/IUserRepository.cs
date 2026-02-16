using JC.Server.Data;
using JC.Server.Models;

namespace JC.Server.Modules.Users
{
    public interface IUserRepository : IGenericMasterRepository<User>
    {
        Task<bool> ExistsByNameAsync(string userName, int? excludeUserId = null);
    }
}

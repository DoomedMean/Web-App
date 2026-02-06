using JC.Server.Data;
using JC.Server.Models;

namespace JC.Server.Modules.Users
{
    public interface IUserRepository : IGenericRepository<User>
    {
        Task<bool> ExistsAsync(string userName);
    }
}

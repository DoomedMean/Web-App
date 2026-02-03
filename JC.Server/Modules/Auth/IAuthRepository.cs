using JC.Server.Data;
using JC.Server.Models;

namespace JC.Server.Modules.Auths
{
    public interface IAuthRepository 
        //: IGenericRepository<User>
    {
        Task<User?> GetByNameAsync(string userName);
    }
}

using JC.Server.Data;
using JC.Server.Models;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace JC.Server.Modules.Categories
{
    public interface ICategoryRepository : IGenericMasterRepository<Category>
    {
        Task<Category?> GetByCodeAsync(string code);
        Task<bool> ExistsByCodeAsync(string code, int? excludeId = null);
    }
}

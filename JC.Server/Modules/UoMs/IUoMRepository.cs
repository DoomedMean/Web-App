using JC.Server.Models;
using JC.Server.Data;

namespace JC.Server.Modules.UoMs
{
    public interface IUoMRepository : IGenericRepository<UoM>
    {
        Task<bool> ExistsByCodeAsync(string uomCode, int? excludeUomId = null);
    }
}
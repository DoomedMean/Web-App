using JC.Server.Models;
using JC.Server.Data;

namespace JC.Server.Modules.UoMs
{
    public interface IUoMRepository : IGenericMasterRepository<UoM>
    {
        Task<UoM?> GetByCodeAsync(string code);

        Task<bool> ExistsByCodeAsync(string uomCode, int? excludeUomId = null);
    }
}
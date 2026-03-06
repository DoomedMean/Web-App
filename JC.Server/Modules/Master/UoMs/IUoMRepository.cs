using JC.Server.Models;
using JC.Server.Shared.Interfaces;

namespace JC.Server.Modules.Master.UoMs
{
    public interface IUoMRepository : IGenericMasterRepository<UoM>
    {
        Task ToggleStatusAsync(UoM entity);

        Task<UoM?> GetByCodeAsync(string code);

        Task<bool> ExistsByCodeAsync(string uomCode, int? excludeUomId = null);
    }
}
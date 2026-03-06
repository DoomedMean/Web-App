using JC.Server.Shared.Interfaces;
using JC.Server.Models;

namespace JC.Server.Modules.Master.Reasons
{
    public interface IReasonRepository : IGenericMasterRepository<Reason>
    {
        Task ToggleStatusAsync(Reason entity);

        Task<bool> ExistsByCodeAsync(string reasonCode, int? excludeReasonId = null);
    }
}

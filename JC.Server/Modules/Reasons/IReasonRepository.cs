using JC.Server.Data;
using JC.Server.Models;

namespace JC.Server.Modules.Reasons
{
    public interface IReasonRepository : IGenericMasterRepository<Reason>
    {
        Task ToggleStatusAsync(Reason entity);

        Task<bool> ExistsByCodeAsync(string reasonCode, int? excludeReasonId = null);
    }
}

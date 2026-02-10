using JC.Server.Data;
using JC.Server.Models;

namespace JC.Server.Modules.Reasons
{
    public interface IReasonRepository : IGenericRepository<Reason>
    {
        Task<bool> ExistsByCodeAsync(string reasonCode, int? excludeReasonId = null);
    }
}

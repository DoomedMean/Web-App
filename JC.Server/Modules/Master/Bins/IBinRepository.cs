using JC.Server.Shared.Interfaces;
using JC.Server.Models;

namespace JC.Server.Modules.Master.Bins
{
    public interface IBinRepository : IGenericMasterRepository<Bin>
    {
        Task ToggleStatusAsync(Bin entity);

        Task<bool> ExistsByNameAsync(int locationID, string binName, int? excludeBinId = null);
    }
}

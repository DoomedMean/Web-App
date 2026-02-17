using JC.Server.Data;
using JC.Server.Models;

namespace JC.Server.Modules.Locations
{
    public interface ILocationRepository : IGenericMasterRepository<Location>
    {
        Task ToggleStatusAsync(Location entity);
        Task<Location?> GetByCodeAsync(string code);
        Task<bool> ExistsByCodeAsync(string code, int? excludeId = null);
    }
}

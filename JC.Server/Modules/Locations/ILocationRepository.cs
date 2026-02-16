using JC.Server.Data;
using JC.Server.Models;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace JC.Server.Modules.Locations
{
    public interface ILocationRepository : IGenericMasterRepository<Location>
    {
        Task<Location?> GetByCodeAsync(string code);
        Task<bool> ExistsByCodeAsync(string code, int? excludeId = null);
    }
}

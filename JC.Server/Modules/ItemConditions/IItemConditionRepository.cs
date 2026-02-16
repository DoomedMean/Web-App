using JC.Server.Data;
using JC.Server.Models;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace JC.Server.Modules.ItemConditions
{
    public interface IItemConditionRepository : IGenericMasterRepository<ItemCondition>
    {
        Task<ItemCondition?> GetByCodeAsync(string code);
        Task<bool> ExistsByCodeAsync(string code, int? excludeId = null);
    }
}

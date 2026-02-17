using JC.Server.Data;
using JC.Server.Models;

namespace JC.Server.Modules.ItemConditions
{
    public interface IItemConditionRepository : IGenericMasterRepository<ItemCondition>
    {
        Task ToggleStatusAsync(ItemCondition entity);
        Task<ItemCondition?> GetByCodeAsync(string code);
        Task<bool> ExistsByCodeAsync(string code, int? excludeId = null);
    }
}

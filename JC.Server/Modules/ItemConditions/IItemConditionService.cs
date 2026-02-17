using JC.Server.Data;

namespace JC.Server.Modules.ItemConditions
{
    public interface IItemConditionService : IGenericMasterService<ItemConditionDto, CreateItemConditionDto, UpdateItemConditionDto>
    {
        Task ToggleStatusAsync(int id);
    }
}

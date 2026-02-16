namespace JC.Server.Modules.ItemConditions
{
    public interface IItemConditionService
    {
        Task<IEnumerable<ItemConditionDto>> GetAllAsync(bool isMasterPage = false);
        Task<ItemConditionDto?> GetByIdAsync(int id);
        Task<ItemConditionDto> CreateAsync(CreateItemConditionDto dto);
        Task UpdateAsync(int id, UpdateItemConditionDto dto);
        Task DeleteAsync(int id);
    }
}

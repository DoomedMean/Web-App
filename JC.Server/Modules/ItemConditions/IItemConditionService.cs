using System.Collections.Generic;
using System.Threading.Tasks;

namespace JC.Server.Modules.ItemConditions
{
    public interface IItemConditionService
    {
        Task<IEnumerable<ItemConditionDto>> GetAllAsync();
        Task<ItemConditionDto?> GetByIdAsync(int id);
        Task<ItemConditionDto> CreateAsync(CreateItemConditionDto dto);
        Task<ItemConditionDto> UpdateAsync(int id, UpdateItemConditionDto dto);
        Task DeleteAsync(int id);
    }
}

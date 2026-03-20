using JC.Server.Shared.Interfaces;

namespace JC.Server.Modules.Master.Categories
{
    public interface ICategoryService : IGenericMasterService<CategoryDto, CreateCategoryDto, UpdateCategoryDto>
    {
        Task ToggleStatusAsync(int id);
        Task BulkUpdateAsync(Stream fileStream);
    }
}

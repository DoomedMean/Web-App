using JC.Server.Data;

namespace JC.Server.Modules.Categories
{
    public interface ICategoryService : IGenericMasterService<CategoryDto, CreateCategoryDto, UpdateCategoryDto>
    {
        Task ToggleStatusAsync(int id);

    }
}

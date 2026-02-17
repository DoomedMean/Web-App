using JC.Server.Data;
using JC.Server.Models;

namespace JC.Server.Modules.Categories
{
    public interface ICategoryRepository : IGenericMasterRepository<Category>
    {
        Task ToggleStatusAsync(Category entity);
        Task<Category?> GetByCodeAsync(string code);
        Task<bool> ExistsByCodeAsync(string code, int? excludeId = null);
    }
}

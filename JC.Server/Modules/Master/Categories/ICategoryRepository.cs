using JC.Server.Shared.Interfaces;
using JC.Server.Models;

namespace JC.Server.Modules.Master.Categories
{
    public interface ICategoryRepository : IGenericMasterRepository<Category>
    {
        Task ToggleStatusAsync(Category entity);
        Task<Category?> GetByCodeAsync(string code);
        Task<bool> ExistsByCodeAsync(string code, int? excludeId = null);
    }
}

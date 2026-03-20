using JC.Server.Shared.Interfaces;

namespace JC.Server.Modules.Master.UoMs
{
    public interface IUoMService : IGenericMasterService<UoMDto, CreateUoMDto, UpdateCategoryDto>
    {
        Task ToggleStatusAsync(int id);
        Task BulkUpdateAsync(Stream fileStream);
    }
}
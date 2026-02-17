using JC.Server.Data;

namespace JC.Server.Modules.UoMs
{
    public interface IUoMService : IGenericMasterService<UoMDto, CreateUoMDto, UpdateUoMDto>
    {
        Task ToggleStatusAsync(int id);
    }
}
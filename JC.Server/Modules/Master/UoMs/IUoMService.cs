using JC.Server.Shared.Interfaces;

namespace JC.Server.Modules.Master.UoMs
{
    public interface IUoMService : IGenericMasterService<UoMDto, CreateUoMDto, UpdateUoMDto>
    {
        Task ToggleStatusAsync(int id);
    }
}
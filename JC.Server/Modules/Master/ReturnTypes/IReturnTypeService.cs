using JC.Server.Shared.Interfaces;

namespace JC.Server.Modules.Master.ReturnTypes
{
    public interface IReturnTypeService : IGenericMasterService<ReturnTypeDto, CreateReturnTypeDto, UpdateReturnTypeDto>
    {
        Task ToggleStatusAsync(int id);
    }
}

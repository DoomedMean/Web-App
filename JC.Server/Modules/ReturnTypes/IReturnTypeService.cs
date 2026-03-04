using JC.Server.Data;

namespace JC.Server.Modules.ReturnTypes
{
    public interface IReturnTypeService : IGenericMasterService<ReturnTypeDto, CreateReturnTypeDto, UpdateReturnTypeDto>
    {
        Task ToggleStatusAsync(int id);
    }
}

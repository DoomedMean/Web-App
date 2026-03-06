using JC.Server.Shared.Interfaces;
using JC.Server.Models;

namespace JC.Server.Modules.Master.ReturnTypes
{
    public interface IReturnTypeRepository : IGenericMasterRepository<ReturnType>
    {
        Task ToggleStatusAsync(ReturnType entity);
        Task<bool> ExistsByCodeAsync(string ReturnTypeCode, int? excludeReturnTypeId = null);
    }
}

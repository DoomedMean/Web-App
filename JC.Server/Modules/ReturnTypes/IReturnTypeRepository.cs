using JC.Server.Data;
using JC.Server.Models;

namespace JC.Server.Modules.ReturnTypes
{
    public interface IReturnTypeRepository : IGenericMasterRepository<ReturnType>
    {
        Task ToggleStatusAsync(ReturnType entity);
        Task<bool> ExistsByCodeAsync(string ReturnTypeCode, int? excludeReturnTypeId = null);
    }
}

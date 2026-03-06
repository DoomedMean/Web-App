using JC.Server.Shared.Interfaces;
using JC.Server.Models;

namespace JC.Server.Modules.Master.PurchaseOrderTypes
{
    public interface IPurchaseOrderTypeRepository : IGenericMasterRepository<PurchaseOrderType>
    {
        Task ToggleStatusAsync(PurchaseOrderType entity);
        Task<PurchaseOrderType?> GetByCodeAsync(string code);
        Task<bool> ExistsByCodeAsync(string code, int? excludeId = null);
    }
}

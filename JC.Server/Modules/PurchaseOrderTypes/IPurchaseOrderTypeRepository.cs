using JC.Server.Data;
using JC.Server.Models;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace JC.Server.Modules.PurchaseOrderTypes
{
    public interface IPurchaseOrderTypeRepository : IGenericMasterRepository<PurchaseOrderType>
    {
        Task<PurchaseOrderType?> GetByCodeAsync(string code);
        Task<bool> ExistsByCodeAsync(string code, int? excludeId = null);
    }
}

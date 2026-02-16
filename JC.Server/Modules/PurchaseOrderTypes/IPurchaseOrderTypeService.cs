using System.Collections.Generic;
using System.Threading.Tasks;

namespace JC.Server.Modules.PurchaseOrderTypes
{
    public interface IPurchaseOrderTypeService
    {
        Task<IEnumerable<PurchaseOrderTypeDto>> GetAllAsync(bool isMasterPage = false);
        Task<PurchaseOrderTypeDto?> GetByIdAsync(int id);
        Task<PurchaseOrderTypeDto> CreateAsync(CreatePurchaseOrderTypeDto dto);
        Task<PurchaseOrderTypeDto> UpdateAsync(int id, UpdatePurchaseOrderTypeDto dto);
        Task DeleteAsync(int id);
    }
}


using static JC.Server.Data.GenericClass;

namespace JC.Server.Modules.PurchaseOrders
{
    public interface IPurchaseOrderService
    {
        Task<IEnumerable<PurchaseOrderDto>> GetAllAsync();
        Task<PaginationResult<PurchaseOrderDto>> GetByPageAsync(PurchaseOrderFilterRequest request);
        Task<PurchaseOrderDto?> GetByIdAsync(int id);
        Task<PurchaseOrderDto> CreateAsync(CreatePurchaseOrderDto dto);
        Task UpdateAsync(int id, UpdatePurchaseOrderDto dto);
        Task DeleteAsync(int id);
        Task<IEnumerable<PurchaseOrderDto>> GetAvailablePOsAsync();
    }
}

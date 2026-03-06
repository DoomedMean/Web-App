using JC.Server.Shared.Interfaces;
using static JC.Server.Shared.DTOs.Pagination;

namespace JC.Server.Modules.Purchase.PurchaseOrders
{
    public interface IPurchaseOrderService :IGenericService<PurchaseOrderDto, CreatePurchaseOrderDto, PurchaseOrderFilterRequest>
    {
        Task UpdateAsync(int id, UpdatePurchaseOrderDto dto);
        Task<IEnumerable<PurchaseOrderDto>> GetAvailablePOsAsync();
        Task<byte[]> GenerateProductTemplateAsync();
    }
}

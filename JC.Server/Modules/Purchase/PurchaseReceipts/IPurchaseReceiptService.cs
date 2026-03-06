
using JC.Server.Shared.Interfaces;

namespace JC.Server.Modules.Purchase.PurchaseReceipts
{
    public interface IPurchaseReceiptService : IGenericService<PurchaseReceiptDto, CreatePurchaseReceiptDto, PurchaseReceiptFilterRequest>
    {
        Task<IEnumerable<PurchaseReceiptDto>> GetAvailableGRNsAsync();
    }
}


using static JC.Server.Data.GenericClass;

namespace JC.Server.Modules.PurchaseReceipts
{
    public interface IPurchaseReceiptService
    {
        Task<IEnumerable<PurchaseReceiptDto>> GetAllAsync();
        Task<PaginationResult<PurchaseReceiptDto>> GetByPageAsync(PurchaseReceiptFilterRequest request);
        Task<PurchaseReceiptDto?> GetByIdAsync(int id);
        Task<PurchaseReceiptDto> CreateAsync(CreatePurchaseReceiptDto dto);
        Task UpdateAsync(int id, UpdatePurchaseReceiptDto dto);
        Task DeleteAsync(int id);
        Task<IEnumerable<PurchaseReceiptDto>> GetAvailableGRNsAsync();
    }
}

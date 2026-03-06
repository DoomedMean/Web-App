using JC.Server.Models;
using JC.Server.Shared.Interfaces;
using static JC.Server.Shared.DTOs.Pagination;

namespace JC.Server.Modules.Purchase.PurchaseReceipts
{
    public interface IPurchaseReceiptRepository : IGenericRepository<PurchaseReceipt>
    {
        Task<PaginationResult<PurchaseReceipt>> GetByPageAsync(int page, int pageSize, string? searchTerm,
            int? supplierID, string? status, DateTime? receiptDateFrom, DateTime? receiptDateTo);
        Task<bool> ExistsByNoAsync(string purchaseReceiptNo, int? excludeId = null);
        Task<IEnumerable<PurchaseReceipt>> GetAvailableGRNsAsync();
    }
}

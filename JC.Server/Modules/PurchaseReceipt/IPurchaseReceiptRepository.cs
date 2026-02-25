using JC.Server.Data;
using JC.Server.Models;
using static JC.Server.Data.GenericClass;

namespace JC.Server.Modules.PurchaseReceipts
{
    public interface IPurchaseReceiptRepository : IGenericRepository<PurchaseReceipt>
    {
        Task<PaginationResult<PurchaseReceipt>> GetByPageAsync(int page, int pageSize, string? searchTerm,
            int? supplierID, string? status, DateTime? receiptDateFrom, DateTime? receiptDateTo);
        Task<bool> ExistsByNoAsync(string purchaseReceiptNo, int? excludeId = null);
        Task<IEnumerable<PurchaseReceipt>> GetAvailableGRNsAsync();
    }
}

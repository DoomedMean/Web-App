using JC.Server.Models;
using JC.Server.Shared.Interfaces;
using static JC.Server.Shared.DTOs.Pagination;

namespace JC.Server.Modules.Purchase.PurchaseOrders
{
    public interface IPurchaseOrderRepository :IGenericRepository<PurchaseOrder>
    {
        Task<PaginationResult<PurchaseOrder>> GetByPageAsync(int page, int pageSize, string? searchTerm, int? POTypeID,
            int? supplierID, string? status, DateTime? orderDateFrom, DateTime? orderDateTo);
        Task<bool> ExistsByNoAsync(string purchaseOrderNo, int? excludeId = null);
        Task<IEnumerable<PurchaseOrder>> GetAvailablePOsAsync();
        Task UpdateAsync(PurchaseOrder entity);
    }
}

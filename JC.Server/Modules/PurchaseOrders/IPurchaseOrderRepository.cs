using JC.Server.Data;
using JC.Server.Models;
using static JC.Server.Data.GenericClass;

namespace JC.Server.Modules.PurchaseOrders
{
    public interface IPurchaseOrderRepository :IGenericRepository<PurchaseOrder>
    {
        Task<PaginationResult<PurchaseOrder>> GetByPageAsync(int page, int pageSize, string? searchTerm, int? POTypeID,
            int? supplierID, string? status, DateTime? orderDateFrom, DateTime? orderDateTo);
        Task<bool> ExistsByNoAsync(string purchaseOrderNo, int? excludeId = null);
        Task<IEnumerable<PurchaseOrder>> GetAvailablePOsAsync();
    }
}

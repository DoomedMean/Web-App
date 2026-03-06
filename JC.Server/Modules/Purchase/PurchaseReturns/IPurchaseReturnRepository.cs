using JC.Server.Models;
using JC.Server.Shared.Interfaces;
using static JC.Server.Shared.DTOs.Pagination;

namespace JC.Server.Modules.Purchase.PurchaseReturns
{
    public interface IPurchaseReturnRepository : IGenericRepository<PurchaseReturn>
    {
        Task<PaginationResult<PurchaseReturn>> GetByPageAsync(int page, int pageSize, string? searchTerm,
            int? supplierID, string? status, DateTime? returnDateFrom, DateTime? returnDateTo);
        Task<bool> ExistsByNoAsync(string purchaseReturntNo, int? excludeId = null);
    }
}

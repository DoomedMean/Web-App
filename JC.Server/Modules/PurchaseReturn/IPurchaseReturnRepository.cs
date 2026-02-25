using JC.Server.Data;
using JC.Server.Models;
using static JC.Server.Data.GenericClass;

namespace JC.Server.Modules.PurchaseReturns
{
    public interface IPurchaseReturnRepository : IGenericRepository<PurchaseReturn>
    {
        Task<PaginationResult<PurchaseReturn>> GetByPageAsync(int page, int pageSize, string? searchTerm,
            int? supplierID, string? status, DateTime? returnDateFrom, DateTime? returnDateTo);
        Task<bool> ExistsByNoAsync(string purchaseReturntNo, int? excludeId = null);
    }
}

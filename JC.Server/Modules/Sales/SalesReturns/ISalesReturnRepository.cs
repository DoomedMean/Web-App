using JC.Server.Models;
using JC.Server.Shared.Interfaces;
using static JC.Server.Shared.DTOs.Pagination;

namespace JC.Server.Modules.Sales.SalesReturns
{
    public interface ISalesReturnRepository : IGenericRepository<SalesReturn>
    {
        Task<PaginationResult<SalesReturn>> GetByPageAsync(int page, int pageSize, string? searchTerm,
            int? customerID, string? status, DateTime? returnDateFrom, DateTime? returnDateTo);
        Task<bool> ExistsByNoAsync(string salesReturntNo, int? excludeId = null);
    }
}

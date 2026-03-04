using JC.Server.Data;
using JC.Server.Models;
using static JC.Server.Data.GenericClass;

namespace JC.Server.Modules.SalesReturns
{
    public interface ISalesReturnRepository : IGenericRepository<SalesReturn>
    {
        Task<PaginationResult<SalesReturn>> GetByPageAsync(int page, int pageSize, string? searchTerm,
            int? customerID, string? status, DateTime? returnDateFrom, DateTime? returnDateTo);
        Task<bool> ExistsByNoAsync(string salesReturntNo, int? excludeId = null);
    }
}

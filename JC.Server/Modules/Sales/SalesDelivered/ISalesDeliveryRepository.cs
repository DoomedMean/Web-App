using JC.Server.Models;
using JC.Server.Shared.Interfaces;
using static JC.Server.Shared.DTOs.Pagination;

namespace JC.Server.Modules.Sales.SalesDelivered
{
    public interface ISalesDeliveryRepository : IGenericRepository<SalesDelivery>
    {
        Task<PaginationResult<SalesDelivery>> GetByPageAsync(int page, int pageSize, string? searchTerm,
            int? locationID, int? customerID, string? status, DateTime? deliveryDateFrom, DateTime? deliveryDateTo);
        Task<bool> ExistsByNoAsync(string salesDeliveryNo, int? excludeId = null);
        Task<IEnumerable<SalesDelivery>> GetAvailableDOsAsync();
    }
}

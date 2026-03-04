using JC.Server.Data;
using JC.Server.Models;
using static JC.Server.Data.GenericClass;

namespace JC.Server.Modules.SalesDeliveries
{
    public interface ISalesDeliveryRepository : IGenericRepository<SalesDelivery>
    {
        Task<PaginationResult<SalesDelivery>> GetByPageAsync(int page, int pageSize, string? searchTerm,
            int? locationID, int? customerID, string? status, DateTime? deliveryDateFrom, DateTime? deliveryDateTo);
        Task<bool> ExistsByNoAsync(string salesDeliveryNo, int? excludeId = null);
        Task<IEnumerable<SalesDelivery>> GetAvailableDOsAsync();
    }
}

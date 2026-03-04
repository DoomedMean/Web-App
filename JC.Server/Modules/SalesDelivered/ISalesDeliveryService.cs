
using static JC.Server.Data.GenericClass;

namespace JC.Server.Modules.SalesDeliveries
{
    public interface ISalesDeliveryService
    {
        Task<IEnumerable<SalesDeliveryDto>> GetAllAsync();
        Task<PaginationResult<SalesDeliveryDto>> GetByPageAsync(SalesDeliveryFilterRequest request);
        Task<SalesDeliveryDto?> GetByIdAsync(int id);
        Task<SalesDeliveryDto> CreateAsync(CreateSalesDeliveryDto dto);
        Task UpdateAsync(int id, UpdateSalesDeliveryDto dto);
        Task DeleteAsync(int id);
        Task<IEnumerable<SalesDeliveryDto>> GetAvailableDOsAsync();
    }
}

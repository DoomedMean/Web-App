using JC.Server.Shared.Interfaces;

namespace JC.Server.Modules.Sales.SalesDelivered
{
    public interface ISalesDeliveryService : IGenericService<SalesDeliveryDto, CreateSalesDeliveryDto, SalesDeliveryFilterRequest>
    {
        Task<IEnumerable<SalesDeliveryDto>> GetAvailableSDsAsync();
    }
}

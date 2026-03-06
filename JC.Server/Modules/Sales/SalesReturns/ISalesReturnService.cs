using JC.Server.Shared.Interfaces;

namespace JC.Server.Modules.Sales.SalesReturns
{
    public interface ISalesReturnService : IGenericService<SalesReturnDto, CreateSalesReturnDto, SalesReturnFilterRequest>
    {

    }
}

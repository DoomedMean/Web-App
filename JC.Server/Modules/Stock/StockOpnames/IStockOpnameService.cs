using JC.Server.Modules.Stock.StockOpnames;
using JC.Server.Shared.Interfaces;

namespace JC.Server.Modules.Stock.Opnames
{
    public interface IStockOpnameService : IGenericService<StockOpnameDto, CreateStockOpnameDto, StockOpnameFilterRequest>
    {

    }
}

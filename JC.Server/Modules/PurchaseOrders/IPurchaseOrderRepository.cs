using JC.Server.Data;
using JC.Server.Models;

namespace JC.Server.Modules.PurchaseOrders
{
    public interface IPurchaseOrderRepository : IGenericRepository<PurchaseOrder>
    {
        Task<bool> ExistsByNoAsync(string purchaseOrderNo, int? excludeId = null);
    }
}

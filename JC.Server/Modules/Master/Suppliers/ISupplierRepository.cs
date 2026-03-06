using JC.Server.Shared.Interfaces;
using JC.Server.Models;

namespace JC.Server.Modules.Master.Suppliers
{
    public interface ISupplierRepository : IGenericMasterRepository<Supplier>
    {
        Task ToggleStatusAsync(Supplier entity);
        Task<bool> ExistsByCodeAsync(string supplierCode, int? excludeSupplierId = null);
    }
}

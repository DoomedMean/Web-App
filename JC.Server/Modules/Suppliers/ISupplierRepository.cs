using JC.Server.Data;
using JC.Server.Models;

namespace JC.Server.Modules.Suppliers
{
    public interface ISupplierRepository : IGenericMasterRepository<Supplier>
    {
        Task ToggleStatusAsync(Supplier entity);
        Task<bool> ExistsByCodeAsync(string supplierCode, int? excludeSupplierId = null);
    }
}

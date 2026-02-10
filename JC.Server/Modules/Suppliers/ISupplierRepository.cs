using JC.Server.Data;
using JC.Server.Models;

namespace JC.Server.Modules.Suppliers
{
    public interface ISupplierRepository : IGenericRepository<Supplier>
    {
        Task<bool> ExistsByCodeAsync(string supplierCode, int? excludeSupplierId = null);
        Task<bool> ExistsByNameAsync(string supplierName, int? excludeSupplierId = null);
    }
}

using JC.Server.Data;
using JC.Server.Models;

namespace JC.Server.Modules.Products
{
    public interface IProductRepository : IGenericMasterRepository<Product>
    {
        Task ToggleStatusAsync(Product entity);
        Task<bool> ExistsByCodeAsync(string productCode, int? excludeProductId = null);
    }
}

using JC.Server.Data;
using JC.Server.Models;

namespace JC.Server.Modules.Products
{
    public interface IProductRepository : IGenericMasterRepository<Product>
    {
        Task<IEnumerable<Product>> GetAllListNameAsync();
        Task ToggleStatusAsync(Product entity);
        Task<decimal> GetCFAsync(int productID, int uomID);
        Task<bool> ExistsByCodeAsync(string productCode, int? excludeProductId = null);
    }
}

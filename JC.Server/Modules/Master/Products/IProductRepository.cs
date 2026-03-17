using JC.Server.Shared.Interfaces;
using JC.Server.Models;

namespace JC.Server.Modules.Master.Products
{
    public interface IProductRepository : IGenericMasterRepository<Product>
    {
        Task<IEnumerable<Product>> GetAllListNameAsync();
        Task ToggleStatusAsync(Product entity);
        Task<decimal> GetCFAsync(int productID, int uomID);
        Task<bool> ExistsByCodeAsync(string productCode, int? excludeProductId = null);
        Task DeleteProductImageAsync(ProductImage image);
    }
}

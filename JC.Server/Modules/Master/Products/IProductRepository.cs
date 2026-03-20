using JC.Server.Shared.Interfaces;
using JC.Server.Models;

namespace JC.Server.Modules.Master.Products
{
    public interface IProductRepository : IGenericMasterRepository<Product>
    {
        Task<IEnumerable<Product>> GetAllListNameAsync();
        Task<decimal> GetCFAsync(int productID, int uomID);
        Task<bool> ExistsByCodeAsync(string productCode, int? excludeProductId = null);
        Task DeleteProductImageAsync(ProductImage image);
        Task<Product?> GetByCodeAsync(string code);
    }
}

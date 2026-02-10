using JC.Server.Data;

namespace JC.Server.Modules.Products
{
    public interface IProductRepository : IGenericRepository<Models.Product>
    {
        Task<bool> ExistsByCodeAsync(string productCode, int? excludeProductId = null);
        Task<bool> ExistsByBarcodeAsync(string barcode, int? excludeProductId = null);
    }
}

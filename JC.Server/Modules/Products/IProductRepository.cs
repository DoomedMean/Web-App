using JC.Server.Data;

namespace JC.Server.Modules.Products
{
    public interface IProductRepository : IGenericMasterRepository<Models.Product>
    {
        Task<bool> ExistsByCodeAsync(string productCode, int? excludeProductId = null);
    }
}

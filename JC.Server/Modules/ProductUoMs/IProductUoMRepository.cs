using JC.Server.Models;

namespace JC.Server.Modules.ProductUoMs
{
    public interface IProductUoMRepository
    {
        Task<ProductUoM?> ExistsAsync(int productID, int uomID);
        Task AddAsync(ProductUoM entity);
        Task UpdateAsync(ProductUoM entity);
        Task DeleteAsync(ProductUoM entity);
    }
}

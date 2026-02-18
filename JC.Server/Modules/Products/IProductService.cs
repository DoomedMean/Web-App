using JC.Server.Data;

namespace JC.Server.Modules.Products
{
    public interface IProductService : IGenericMasterService<ProductDto, CreateProductDto, UpdateProductDto>
    {
        Task<IEnumerable<ProductDto>> GetAllListNameAsync();
        Task ToggleStatusAsync(int id);
    }
}

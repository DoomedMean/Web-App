using JC.Server.Data;

namespace JC.Server.Modules.Products
{
    public interface IProductService : IGenericMasterService<ProductDto, CreateProductDto, UpdateProductDto>
    {
        Task ToggleStatusAsync(int id);
    }
}

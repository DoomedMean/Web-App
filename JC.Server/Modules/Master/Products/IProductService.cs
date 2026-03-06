using JC.Server.Shared.Interfaces;

namespace JC.Server.Modules.Master.Products
{
    public interface IProductService : IGenericMasterService<ProductDto, CreateProductDto, UpdateProductDto>
    {
        Task<IEnumerable<ProductDto>> GetAllListNameAsync();
        Task ToggleStatusAsync(int id);
    }
}

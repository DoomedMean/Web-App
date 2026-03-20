using JC.Server.Shared.Interfaces;

namespace JC.Server.Modules.Master.Products
{
    public interface IProductService : IGenericMasterService<ProductDto, CreateProductDto, UpdateProductDto>
    {
        Task<IEnumerable<ProductDto>> GetAllListNameAsync();
        Task ToggleStatusAsync(int id);
        Task UploadImagesAsync(int productId, ProductImageUploadDto dto);
        Task<IEnumerable<PublicProductDto>> GetAllPublicAsync();
        Task<PublicProductDto?> GetPublicByIdAsync(int id);
        Task<List<dynamic>> BulkUpdateAsync(Stream fileStream);
    }
}

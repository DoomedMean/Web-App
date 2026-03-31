using JC.Server.Models;
using JC.Server.Shared.Interfaces;

namespace JC.Server.Modules.Master.Products
{
    public interface IProductService : IGenericMasterService<ProductDto, CreateProductDto, UpdateProductDto>
    {
        Task<IEnumerable<ProductDto>> GetAllListNameAsync();
        Task ToggleStatusAsync(int id);
        Task UploadImagesAsync(int productId, ProductImageUploadDto dto);
        Task<IEnumerable<PublicProductDto>> GetAllPublicAsync();
        Task<PublicProductDto?> GetPublicByCodeAsync(string productCode);
        Task<List<dynamic>> BulkUpdateAsync(Stream fileStream);

        #region Store
        Task<IEnumerable<PublicProductDto>> GetProductByPageAsync(int page, int pageSize, string? search = null, int? categoryID = null);
        #endregion
    }
}

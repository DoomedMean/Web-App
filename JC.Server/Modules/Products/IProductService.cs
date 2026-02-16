namespace JC.Server.Modules.Products
{
    public interface IProductService
    {
        Task<IEnumerable<ProductDto>> GetAllAsync(bool isMasterPage = false);
        Task<ProductDto?> GetByIdAsync(int id);
        Task<ProductDto> CreateAsync(CreateProductDto dto);
        Task<ProductDto> UpdateAsync(int id, UpdateProductDto dto);
        Task DeleteAsync(int id);
    }
}

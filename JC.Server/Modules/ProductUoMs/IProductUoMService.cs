namespace JC.Server.Modules.ProductUoMs
{
    public interface IProductUoMService
    {
        Task<ProductUoMDto> CreateAsync(CreateProductUoMDto dto);
        Task UpdateAsync(int id, UpdateProductUoMDto dto);
    }
}

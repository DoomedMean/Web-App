using JC.Server.Models;
using JC.Server.Services;
using System;
using System.ComponentModel.DataAnnotations;

namespace JC.Server.Modules.Products
{
    public class ProductService : IProductService
    {
        private readonly IProductRepository _repo;
        private readonly ICurrentUserService _currentUser;

        public ProductService(IProductRepository repo, ICurrentUserService currentUser)
        {
            _repo = repo;
            _currentUser = currentUser;
        }

        public async Task<IEnumerable<ProductDto>> GetAllAsync()
        {
            var products = await _repo.GetAllAsync();
            return products.Select(MapToDto);
        }

        public async Task<ProductDto?> GetByIdAsync(int id)
        {
            var product = await _repo.GetByIdAsync(id);
            if (product == null) return null;
            return MapToDto(product);
        }

        public async Task<ProductDto> CreateAsync(CreateProductDto dto)
        {
            var productCode = dto.ProductCode.Trim().ToUpperInvariant();

            if (string.IsNullOrWhiteSpace(productCode))
                throw new ValidationException("Purchase Order Type Code cannot be empty.");

            // Check if product code already exists
            if (await _repo.ExistsByCodeAsync(productCode))
            {
                throw new InvalidOperationException($"Product code '{productCode}' already exists");
            }

            var now = DateTime.UtcNow;
            var currentUserName = _currentUser.GetCurrentUserName();

            var product = new Product
            {
                ProductCode = productCode,
                ProductName = dto.ProductName.Trim(),
                Description = dto.Description?.Trim(),
                isActive = dto.IsActive,
                CreatedAt = now,
                CreatedBy = currentUserName,
                UpdatedAt = now,
                UpdatedBy = currentUserName,
            };

            await _repo.AddAsync(product);

            return MapToDto(product);
        }

        public async Task UpdateAsync(int id, UpdateProductDto dto)
        {
            var product = await _repo.GetByIdAsync(id);
            if (product == null) throw new KeyNotFoundException("Product not found");

            // Check if the new product code already exists (excluding current product)
            if (dto.ProductCode != null)
            {
                var newProductCode = dto.ProductCode.Trim().ToUpperInvariant();

                if (string.IsNullOrWhiteSpace(newProductCode))
                    throw new ValidationException("Purchase Order Code cannot be empty.");

                if (newProductCode != product.ProductCode && await _repo.ExistsByCodeAsync(newProductCode, id))
                {
                    throw new InvalidOperationException($"Product code '{newProductCode}' already exists");
                }
                product.ProductCode = newProductCode;
            }

            product.ProductName = dto.ProductName?.Trim() ?? product.ProductName;
            product.Description = dto.Description?.Trim() ?? product.Description;
            product.isActive = dto.IsActive ?? product.isActive;
            product.UpdatedAt = DateTime.UtcNow;
            product.UpdatedBy = _currentUser.GetCurrentUserName();

            await _repo.UpdateAsync(product);
        }

        public async Task DeleteAsync(int id)
        {
            var product = await _repo.GetByIdAsync(id);
            if (product == null) throw new KeyNotFoundException("Product not found");

            await _repo.DeleteAsync(id);
        }

        private static ProductDto MapToDto(Product p)
        {
            return new ProductDto
            {
                ProductID = p.ProductID,
                ProductCode = p.ProductCode,
                ProductName = p.ProductName,
                CategoryCode = p.Category.CategoryCode,
                CategoryName = p.Category.CategoryName,
                BaseUomCode = p.BaseUom.UomCode,
                BaseUomName = p.BaseUom.UomName,
                Description = p.Description,
                IsActive = p.isActive,
                CreatedAt = p.CreatedAt,
                CreatedBy = p.CreatedBy,
                UpdatedAt = p.UpdatedAt,
                UpdatedBy = p.UpdatedBy
            };
        }
    }
}

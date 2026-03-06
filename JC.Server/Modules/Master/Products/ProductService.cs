using JC.Server.Models;
using JC.Server.Modules.Master.Categories;
using JC.Server.Modules.Master.UoMs;
using JC.Server.Services;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using System.ComponentModel.DataAnnotations;

namespace JC.Server.Modules.Master.Products
{
    public class ProductService : IProductService
    {
        private readonly IProductRepository _repo;
        private readonly IUoMRepository _uomRepo;
        private readonly ICategoryRepository _categoryRepo;
        private readonly ICurrentUserService _currentUser;

        public ProductService(
            IProductRepository repo, 
            ICategoryRepository categoryRepo, 
            IUoMRepository uomRepo,
            ICurrentUserService currentUser)
        {
            _repo = repo;
            _categoryRepo = categoryRepo;
            _uomRepo = uomRepo;
            _currentUser = currentUser;
        }

        public async Task<IEnumerable<ProductDto>> GetAllAsync(bool isMasterPage = false)
        {
            var products = await _repo.GetAllAsync(isMasterPage);
            return products.Select(MapToDto);
        }

        public async Task<IEnumerable<ProductDto>> GetAllListNameAsync()
        {
            var products = await _repo.GetAllListNameAsync();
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
            var productCode = dto.ProductCode?.Trim().ToUpperInvariant();

            if (string.IsNullOrWhiteSpace(productCode))
                throw new ValidationException("Product Code cannot be empty.");

            if (await _repo.ExistsByCodeAsync(productCode))
                throw new InvalidOperationException($"Product code '{productCode}' already exists");

            var category = await _categoryRepo.GetByIdAsync(dto.CategoryID);
            if (category == null) 
                throw new KeyNotFoundException($"Category '{dto.CategoryID}' not found");

            var baseUom = await _uomRepo.GetByIdAsync(dto.BaseUomID);
            if (baseUom == null) 
                throw new KeyNotFoundException($"Base UoM '{dto.BaseUomID}' not found");

            var now = DateTime.UtcNow;
            var currentUserName = _currentUser.GetCurrentUserName();

            var productUoMs = dto.ProductUoMs
                        .Select(u => new ProductUoM
                        {
                            UomID = u.UomID,
                            ConversionFactor = u.ConversionFactor,
                            purchase_price = u.purchase_price,
                            selling_price = u.selling_price,
                            CreatedAt = now,
                            CreatedBy = currentUserName,
                            UpdatedAt = now,
                            UpdatedBy = currentUserName
                        })
                        .ToList();

            if (!productUoMs.Any(u => u.UomID == baseUom.UomID))
            {
                productUoMs.Insert(0, new ProductUoM
                {
                    UomID = baseUom.UomID,
                    ConversionFactor = 1,
                    purchase_price = 0,
                    selling_price = 0,
                    CreatedAt = now,
                    CreatedBy = currentUserName,
                    UpdatedAt = now,
                    UpdatedBy = currentUserName
                });
            }

            var product = new Product
            {
                ProductCode = productCode,
                ProductName = dto.ProductName?.Trim() ?? string.Empty,
                Description = dto.Description?.Trim(),
                CategoryID = category.CategoryID,
                BaseUomID = baseUom.UomID,
                isActive = dto.IsActive,
                CreatedAt = now,
                CreatedBy = currentUserName,
                UpdatedAt = now,
                UpdatedBy = currentUserName,
                ProductUoMs = productUoMs
            };

            await _repo.AddAsync(product);

            return MapToDto(product);
        }

        public async Task UpdateAsync(int id, UpdateProductDto dto)
        {
            var product = await _repo.GetByIdAsync(id);
            if (product == null)
                throw new KeyNotFoundException("Product not found");

            var category = await _categoryRepo.GetByIdAsync(dto.CategoryID);
            if (category == null)
                throw new KeyNotFoundException($"Category '{dto.CategoryID}' not found");

            var baseUom = await _uomRepo.GetByIdAsync(dto.BaseUomID);
            if (baseUom == null)
                throw new KeyNotFoundException($"Base UoM '{dto.BaseUomID}' not found");

            var newProductCode = dto.ProductCode?.Trim().ToUpperInvariant();

            if (string.IsNullOrWhiteSpace(newProductCode))
                throw new ValidationException("Product Code cannot be empty.");

            if (newProductCode != product.ProductCode && await _repo.ExistsByCodeAsync(newProductCode, id))
                throw new InvalidOperationException($"Product code '{newProductCode}' already exists");

            var now = DateTime.Now;
            var currentUserName = _currentUser.GetCurrentUserName();
            product.ProductCode = newProductCode;
            product.ProductName = dto.ProductName?.Trim() ?? product.ProductName;
            product.Description = dto.Description?.Trim() ?? product.Description;
            product.isActive = dto.IsActive ?? product.isActive;
            product.CategoryID = category.CategoryID;
            product.BaseUomID = baseUom.UomID;
            product.UpdatedAt = now;
            product.UpdatedBy = currentUserName;

            // === Update ProductUoMs ===
            var incomingUoMs = dto.ProductUoMs ?? new List<ProductUomDto>();

            // 1. Remove UOMs that are no longer present
            var toRemove = product.ProductUoMs
                .Where(u => !incomingUoMs.Any(i => i.UomID == u.UomID))
                .ToList();
            foreach (var u in toRemove)
                product.ProductUoMs.Remove(u);

            // 2. Add new or update existing
            foreach (var uDto in incomingUoMs)
            {
                var existing = product.ProductUoMs.FirstOrDefault(u => u.UomID == uDto.UomID);
                if (existing != null)
                {
                    // update
                    existing.ConversionFactor = uDto.ConversionFactor;
                    existing.purchase_price = uDto.purchase_price;
                    existing.selling_price = uDto.selling_price;
                    existing.UpdatedAt = now;
                    existing.UpdatedBy = currentUserName;
                }
                else
                {
                    // add new
                    product.ProductUoMs.Add(new ProductUoM
                    {
                        UomID = uDto.UomID,
                        ConversionFactor = uDto.ConversionFactor,
                        purchase_price = uDto.purchase_price,
                        selling_price = uDto.selling_price,
                        CreatedAt = now,
                        CreatedBy = currentUserName,
                        UpdatedAt = now,
                        UpdatedBy = currentUserName
                    });
                }
            }

            await _repo.UpdateAsync(product);
        }

        public async Task DeleteAsync(int id)
        {
            var product = await _repo.GetByIdAsync(id);
            if (product == null) 
                throw new KeyNotFoundException("Product not found");

            await _repo.DeleteAsync(product);
        }

        public async Task ToggleStatusAsync(int id)
        {
            var entity = await _repo.GetByIdAsync(id);
            if (entity == null)
                throw new KeyNotFoundException("Product not found");

            entity.isActive = !entity.isActive;

            await _repo.ToggleStatusAsync(entity);
        }

        private static ProductDto MapToDto(Product p)
        {
            return new ProductDto
            {
                ProductID = p.ProductID,
                ProductCode = p.ProductCode,
                ProductName = p.ProductName,
                CategoryID = p.CategoryID,
                CategoryCode = p.Category?.CategoryCode,
                CategoryName = p.Category?.CategoryName,
                BaseUomID = p.BaseUomID,
                BaseUomCode = p.BaseUom?.UomCode,
                BaseUomName = p.BaseUom?.UomName,
                Description = p.Description,
                IsActive = p.isActive,
                ProductUoMs = p.ProductUoMs.Select(x => new ProductUomDto
                {
                    UomID = x.UomID,
                    UomCode = x.Uom?.UomCode,
                    UomName = x.Uom?.UomName,
                    ConversionFactor = x.ConversionFactor,
                    purchase_price = x.purchase_price,
                    selling_price = x.selling_price
                }).ToList() ?? new List<ProductUomDto>()
            };
        }
    }
}

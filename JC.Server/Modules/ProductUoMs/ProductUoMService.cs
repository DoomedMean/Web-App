using JC.Server.Models;
using JC.Server.Modules.Products;
using JC.Server.Modules.UoMs;
using JC.Server.Services;
using System.ComponentModel.DataAnnotations;

namespace JC.Server.Modules.ProductUoMs
{
    public class ProductUoMService : IProductUoMService
    {
        private readonly IProductUoMRepository _repo;
        private readonly IProductRepository _productRepo;
        private readonly IUoMRepository _uomRepo;
        private readonly ICurrentUserService _currentUser;

        public ProductUoMService(IProductUoMRepository repo, IProductRepository productRepo, IUoMRepository uomRepo, ICurrentUserService currentUser)
        {
            _repo = repo;
            _productRepo = productRepo;
            _uomRepo = uomRepo;
            _currentUser = currentUser;
        }

        public async Task<ProductUoMDto> CreateAsync(CreateProductUoMDto dto)
        {
            var product = await _productRepo.GetByIdAsync(dto.ProductID);
            if (product == null) throw new KeyNotFoundException($"Product with ID {dto.ProductID} not found");

            var uom = await _uomRepo.GetByIdAsync(dto.UoMID);
            if (uom == null)
                throw new KeyNotFoundException($"UoM with ID {dto.UoMID} not found.");

            if (dto.ConversionFactor <= 0)
            {
                throw new ValidationException($"Conversion factor cannot be zero or negative.");
            }

            var now = DateTime.UtcNow;
            var currentUserName = _currentUser.GetCurrentUserName();

            var productUom = new ProductUoM
            {
                ProductID = product.ProductID,
                UomID = uom.UomID,
                ConversionFactor = dto.ConversionFactor,
                purchase_price = dto.purchase_price,
                selling_price = dto.selling_price,
                CreatedAt = now,
                CreatedBy = currentUserName,
                UpdatedAt = now,
                UpdatedBy = currentUserName,
            };

            await _repo.AddAsync(productUom);

            return MapToDto(productUom);
        }

        public async Task UpdateAsync(int id, UpdateProductUoMDto dto)
        {
            var product = await _productRepo.GetByIdAsync(dto.ProductID);
            if (product == null) throw new KeyNotFoundException($"Product with ID {dto.ProductID} not found");

            if (dto.ConversionFactor <= 0)
                throw new ValidationException($"Conversion factor cannot be zero or negative.");

            var productUoM = await _repo.ExistsAsync(dto.ProductID, dto.UoMID);

            if (productUoM == null)
                throw new InvalidOperationException("This UoM is already assigned to the product.");


            if (dto.UoMID > 0)
            {
                var uom = await _uomRepo.GetByIdAsync(dto.UoMID);
                if (uom == null)
                    throw new KeyNotFoundException($"UoM not found.");

                productUoM.UomID = dto.UoMID;
            }

            productUoM.ConversionFactor = dto.ConversionFactor;
            productUoM.purchase_price = dto.purchase_price;
            productUoM.selling_price = dto.selling_price;
            productUoM.UpdatedAt = DateTime.UtcNow;
            productUoM.UpdatedBy = _currentUser.GetCurrentUserName();

            await _repo.UpdateAsync(productUoM);
        }

        private static ProductUoMDto MapToDto(ProductUoM p)
        {
            return new ProductUoMDto
            {
                ProductID = p.ProductID,
                UoMID = p.UomID,
                ConversionFactor = p.ConversionFactor,
                purchase_price = p.purchase_price,
                selling_price = p.selling_price
            };
        }
    }
}

using ClosedXML.Excel;
using JC.Server.Data;
using JC.Server.Models;
using JC.Server.Modules.Master.Categories;
using JC.Server.Modules.Master.UoMs;
using JC.Server.Modules.Stock.StockInformation;
using JC.Server.Services;
using System.ComponentModel.DataAnnotations;

namespace JC.Server.Modules.Master.Products
{
    public class ProductService : IProductService
    {
        private readonly AppDbContext _context;
        private readonly IProductRepository _repo;
        private readonly IUoMRepository _uomRepo;
        private readonly ICategoryRepository _categoryRepo;
        private readonly ICurrentUserService _currentUser;
        private readonly IStockInformationRepository _stockInformationRepo;

        public ProductService(
            AppDbContext dbContext,
            IProductRepository repo, 
            ICategoryRepository categoryRepo, 
            IUoMRepository uomRepo,
            ICurrentUserService currentUser,
            IStockInformationRepository stockInformation)
        {
            _context = dbContext;
            _repo = repo;
            _categoryRepo = categoryRepo;
            _uomRepo = uomRepo;
            _currentUser = currentUser;
            _stockInformationRepo = stockInformation;
        }

        #region Admin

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
            await _context.SaveChangesAsync();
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
            await _context.SaveChangesAsync();
        }

        public async Task UploadImagesAsync(int productId, ProductImageUploadDto dto)
        {
            var product = await _repo.GetByIdAsync(productId);
            if (product == null)
                throw new KeyNotFoundException("Product not found");

            var now = DateTime.Now;
            var currentUserName = _currentUser.GetCurrentUserName();

            using var transaction = await _context.Database.BeginTransactionAsync();

            try
            {
                // ================================
                // Remove Images
                // ================================
                if (dto.RemovedImageIDs != null && dto.RemovedImageIDs.Any())
                {
                    var imagesToRemove = product.ProductImages
                        .Where(img => dto.RemovedImageIDs.Contains(img.ProductImageID))
                        .ToList();

                    foreach (var img in imagesToRemove)
                    {
                        // Delete physical file
                        var physicalPath = Path.Combine("wwwroot", img.ImageUrl.TrimStart('/'));
                        if (File.Exists(physicalPath))
                        {
                            File.Delete(physicalPath);
                        }

                        // Remove from collection
                        product.ProductImages.Remove(img);

                        // Delete from database via repository
                        await _repo.DeleteProductImageAsync(img);
                    }
                }

                // ================================
                // Upload New Images
                // ================================
                var newImagesList = new List<ProductImage>();

                if (dto.ImagesFiles != null && dto.ImagesFiles.Any())
                {
                    var uploadPath = Path.Combine("wwwroot", "images", "products");

                    if (!Directory.Exists(uploadPath))
                        Directory.CreateDirectory(uploadPath);

                    var imageIndex = 0;

                    foreach (var file in dto.ImagesFiles)
                    {
                        if (file.Length == 0) continue;

                        var fileName = $"{Guid.NewGuid()}{Path.GetExtension(file.FileName)}";
                        var filePath = Path.Combine(uploadPath, fileName);

                        using (var stream = new FileStream(filePath, FileMode.Create))
                        {
                            await file.CopyToAsync(stream);
                        }

                        var newImage = new ProductImage
                        {
                            ImageUrl = $"/images/products/{fileName}",
                            isPrimary = false, // will be set later
                            UpdatedAt = now,
                            UpdatedBy = currentUserName
                        };

                        newImagesList.Add(newImage);
                        product.ProductImages.Add(newImage);
                        imageIndex++;
                    }
                }

                // ================================
                // Set Primary Image
                // ================================

                // Reset all to non-primary first
                foreach (var img in product.ProductImages)
                {
                    img.isPrimary = false;
                }

                // Set primary based on PrimaryImageID (existing) or PrimaryNewImageIndex (new)
                if (dto.PrimaryImageID.HasValue)
                {
                    var primaryImage = product.ProductImages
                        .FirstOrDefault(img => img.ProductImageID == dto.PrimaryImageID.Value);
                    if (primaryImage != null)
                    {
                        primaryImage.isPrimary = true;
                    }
                }
                else if (dto.PrimaryNewImageIndex.HasValue && newImagesList.Any())
                {
                    var primaryIndex = dto.PrimaryNewImageIndex.Value;
                    if (primaryIndex >= 0 && primaryIndex < newImagesList.Count)
                    {
                        newImagesList[primaryIndex].isPrimary = true;
                    }
                }
                else if (product.ProductImages.Any())
                {
                    // Fallback: set first image as primary if none specified
                    product.ProductImages.First().isPrimary = true;
                }
                await _repo.UpdateAsync(product);
                await _context.SaveChangesAsync();
                await transaction.CommitAsync();
            }
            catch(Exception ex)
            {
                await transaction.RollbackAsync();
                throw new InvalidOperationException("Update Image failed: " + ex.Message);
            }
        }

        public async Task DeleteAsync(int id)
        {
            var product = await _repo.GetByIdAsync(id);
            if (product == null) 
                throw new KeyNotFoundException("Product not found");

            // Delete all product images from filesystem
            if (product.ProductImages != null && product.ProductImages.Any())
            {
                foreach (var img in product.ProductImages.ToList())
                {
                    var physicalPath = Path.Combine("wwwroot", img.ImageUrl.TrimStart('/'));
                    if (File.Exists(physicalPath))
                    {
                        File.Delete(physicalPath);
                    }
                }
            }

            await _repo.DeleteAsync(product);
            await _context.SaveChangesAsync();
        }

        public async Task ToggleStatusAsync(int id)
        {
            var entity = await _repo.GetByIdAsync(id);
            if (entity == null)
                throw new KeyNotFoundException("Product not found");

            entity.isActive = !entity.isActive;

            await _context.SaveChangesAsync();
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
                }).ToList() ?? new List<ProductUomDto>(),
                ProductImages = p.ProductImages?.Select(x => new ProductImageDto
                {
                    ImageID = x.ProductImageID,
                    // Normalize URL to lowercase for consistency
                    ImageUrl = x.ImageUrl.Replace("/Images/", "/images/"),
                    IsPrimary = x.isPrimary
                }).ToList() ?? new List<ProductImageDto>()
            };
        }

        public async Task<List<dynamic>> BulkUpdateAsync(Stream fileStream)
        {
            #region Excel Processing
            using var workbook = new XLWorkbook(fileStream);

            // Check if Product sheet exists
            if (!workbook.Worksheets.Contains("Product"))
            {
                throw new InvalidOperationException("Excel file does not contain 'Product' sheet");
            }

            var worksheet = workbook.Worksheet("Product");
            var range = worksheet.RangeUsed();

            // Check if the worksheet has any used cells
            if (range == null)
            {
                throw new InvalidOperationException("Product sheet is empty");
            }

            var rows = range.RowsUsed().Skip(1); // Skip header row
            var rawRows = new List<dynamic>();

            foreach (var row in rows)
            {
                // Read cell values
                var code = row.Cell(1).GetString().Trim().ToUpperInvariant();
                var isActiveValue = row.Cell(3).GetString().Trim();

                // Skip empty rows
                if (string.IsNullOrWhiteSpace(code))
                    continue;

                // Parse isActive (1 = true, 0 = false)
                bool? isActive = null;
                if (!string.IsNullOrWhiteSpace(isActiveValue))
                {
                    if (int.TryParse(isActiveValue, out int activeInt))
                    {
                        isActive = activeInt == 1;
                    }
                }

                rawRows.Add(new
                {
                    ProductCode = code,
                    ProductName = row.Cell(2).GetString().Trim(),
                    IsActive = isActive,
                    CategoryCode = row.Cell(4).GetString().Trim(),
                    Description = row.Cell(5).GetString().Trim(),
                    UomCode = row.Cell(6).GetString().Trim(),
                    ConversionFactor = row.Cell(7).GetValue<decimal>(),
                    PurchasePrice = row.Cell(8).GetValue<decimal>(),
                    SellingPrice = row.Cell(9).GetValue<decimal>()
                });
            }
            #endregion

            using var transaction = await _context.Database.BeginTransactionAsync();

            var errors = new List<dynamic>();

            var groupedProducts = rawRows
                                    .GroupBy(x => x.ProductCode)
                                    .ToList();

            var now = DateTime.UtcNow;
            var currentUserName = _currentUser.GetCurrentUserName();

            var uomDict = (await _uomRepo.GetAllAsync(isMasterPage: false))
                            .ToDictionary(x => x.UomCode, x => x);
            var categoryDict = (await _categoryRepo.GetAllAsync(isMasterPage: false))
                                .ToDictionary(x => x.CategoryCode, x => x);

            try
            {
                foreach (var group in groupedProducts)
                {
                    var first = group.First();

                    // CATEGORY VALIDATION
                    if (!categoryDict.TryGetValue(first.CategoryCode, out Category category))
                    {
                        errors.Add(new
                        {
                            ProductCode = group.Key,
                            Message = $"Category not found: {first.CategoryCode}"
                        });
                        continue; // ❗ skip 1 product full
                    }

                    var baseUomCode = group.FirstOrDefault(x => !string.IsNullOrWhiteSpace(x.UomCode) && x.ConversionFactor == 1)
                                        ?.UomCode;

                    if (!uomDict.TryGetValue(baseUomCode, out UoM baseUom))
                    {
                        errors.Add(new
                        {
                            ProductCode = group.Key,
                            Message = $"UOM with CF 1 not found: {baseUomCode}"
                        });
                        continue; // ❗ skip 1 product full
                    }

                    Product entity = await _repo.GetByCodeAsync(first.ProductCode);

                    if (entity != null)
                    {
                        entity.ProductName = first.ProductName ?? entity.ProductName;
                        entity.CategoryID = category != null ? category.CategoryID : entity.CategoryID;
                        entity.BaseUomID = baseUom != null ? baseUom.UomID : entity.BaseUomID;
                        entity.Description = first.Description ?? entity.Description;
                        entity.isActive = first.IsActive ?? entity.isActive;
                        entity.UpdatedBy = currentUserName;
                        entity.UpdatedAt = now;
                    }
                    else
                    {
                        entity = new Product()
                        {
                            ProductCode = first.ProductCode,
                            ProductName = first.ProductName ?? string.Empty,
                            CategoryID = category != null ? category.CategoryID : 0,
                            BaseUomID = baseUom != null ? baseUom.UomID : 0,
                            Description = first.Description,
                            isActive = first.IsActive ?? true,
                            CreatedAt = now,
                            CreatedBy = currentUserName,
                            UpdatedAt = now,
                            UpdatedBy = currentUserName
                        };
                    }

                    foreach (var item in group)
                    {
                        if (string.IsNullOrWhiteSpace(item.UomCode))
                            continue;

                        if (!uomDict.TryGetValue(item.UomCode, out UoM uom))
                        {
                            errors.Add(new
                            {
                                ProductCode = group.Key,
                                Message = $"UOM not found: {item.UomCode}"
                            });
                            continue; // ❗ skip UOM ini saja
                        }

                        var existingUom = entity.ProductUoMs.FirstOrDefault(u => u.UomID == uom.UomID);

                        if (existingUom == null)
                        {
                            entity.ProductUoMs.Add(new ProductUoM
                            {
                                ProductID = entity.ProductID,
                                UomID = uom.UomID,
                                ConversionFactor = item.ConversionFactor,
                                purchase_price = item.PurchasePrice,
                                selling_price = item.SellingPrice,
                                CreatedAt = now,
                                CreatedBy = currentUserName,
                                UpdatedAt = now,
                                UpdatedBy = currentUserName
                            });
                        }
                        else
                        {
                            existingUom.ConversionFactor = item.ConversionFactor;
                            existingUom.purchase_price = item.PurchasePrice;
                            existingUom.selling_price = item.SellingPrice;
                            existingUom.UpdatedAt = now;
                            existingUom.UpdatedBy = currentUserName;
                        }
                    }

                    if (entity.ProductID == 0)
                        await _repo.AddAsync(entity);
                    else
                        await _repo.UpdateAsync(entity);
                }
                await _context.SaveChangesAsync();
                await transaction.CommitAsync();
                return errors;
            }

            catch (Exception ex)
            {
                await transaction.RollbackAsync();
                throw new InvalidOperationException("Bulk update failed: " + ex.Message);
            }
        }
        #endregion

        #region Public

        public async Task<IEnumerable<PublicProductDto>> GetAllPublicAsync()
        {
            var products = await _repo.GetAllAsync(isMasterPage: false);

            return products
                .Select(p =>
                {
                    var uomOptions = p.ProductUoMs
                    .Select(u => new ProductUomDto
                    {
                        UomID = u.UomID,
                        UomCode = u.Uom?.UomCode,
                        UomName = u.Uom?.UomName,
                        ConversionFactor = u.ConversionFactor,
                        selling_price = u.selling_price
                    })
                    .OrderBy(u => u.UomName)
                    .ToList();

                    var prices = uomOptions.Select(u => u.selling_price).ToList();
                    var minPrice = prices.Any() ? prices.Min() : 0;
                    var maxPrice = prices.Any() ? prices.Max() : 0;

                    return new PublicProductDto
                    {
                        ProductCode = p.ProductCode,
                        ProductName = p.ProductName,
                        Description = p.Description,
                        MinSellingPrice = minPrice,
                        MaxSellingPrice = maxPrice,
                        HasMultipleUoms = uomOptions.Count > 1,
                        UomOptions = uomOptions,
                        ImageUrl = p.ProductImages
                        .Select(img => img.ImageUrl.Replace("/Images/", "/images/"))
                        .ToList()
                    };
                })
                .ToList();
        }

        public async Task<PublicProductDto?> GetPublicByCodeAsync(string ProductCode)
        {
            var product = await _repo.GetByCodeAsync(ProductCode);
            if (product == null || !product.isActive) return null;

            // Get stock for locationID = 1
            var stock = await _stockInformationRepo.GetAvailableStockAsync(1, product.ProductID);

            var uomOptions = product.ProductUoMs
                                .Select(u => new ProductUomDto
                                {
                                    UomID = u.UomID,
                                    UomCode = u.Uom?.UomCode,
                                    UomName = u.Uom?.UomName,
                                    ConversionFactor = u.ConversionFactor,
                                    selling_price = u.selling_price
                                })
                                .OrderBy(u => u.selling_price)
                                .ToList();

            var prices = uomOptions.Select(u => u.selling_price).ToList();
            var minPrice = prices.Any() ? prices.Min() : 0;
            var maxPrice = prices.Any() ? prices.Max() : 0;

            return new PublicProductDto
            {
                ProductCode = ProductCode,
                ProductName = product.ProductName,
                Description = product.Description,
                MinSellingPrice = minPrice,
                MaxSellingPrice = maxPrice,
                HasMultipleUoms = uomOptions.Count > 1,
                UomOptions = uomOptions,
                ImageUrl = product.ProductImages
                    .OrderByDescending(img => img.isPrimary)
                    .Select(img => img.ImageUrl.Replace("/Images/", "/images/"))
                    .ToList(),
                Stock = stock?.Stock ?? 0
            };
        }

        public async Task<IEnumerable<PublicProductDto>> GetProductByPageAsync(int page, int pageSize, string? search, int? categoryID)
        {
            var products = await _repo.GetProductByPageAsync(page, pageSize, search, categoryID);

            return products
                    .Select(p =>
                    {
                        var uomOptions = p.ProductUoMs
                        .Select(u => new ProductUomDto
                        {
                            UomID = u.UomID,
                            UomCode = u.Uom?.UomCode,
                            UomName = u.Uom?.UomName,
                            ConversionFactor = u.ConversionFactor,
                            selling_price = u.selling_price
                        })
                        .OrderBy(u => u.UomName)
                        .ToList();

                        var prices = uomOptions.Select(u => u.selling_price).ToList();
                        var minPrice = prices.Any() ? prices.Min() : 0;
                        var maxPrice = prices.Any() ? prices.Max() : 0;

                        return new PublicProductDto
                        {
                            ProductCode = p.ProductCode,
                            ProductName = p.ProductName,
                            Description = p.Description,
                            MinSellingPrice = minPrice,
                            MaxSellingPrice = maxPrice,
                            HasMultipleUoms = uomOptions.Count > 1,
                            UomOptions = uomOptions,
                            ImageUrl = p.ProductImages
                            .Select(img => img.ImageUrl.Replace("/Images/", "/images/"))
                            .ToList()
                        };
                    })
                    .ToList();
        }
        #endregion
    }
}

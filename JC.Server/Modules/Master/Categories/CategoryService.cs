using ClosedXML.Excel;
using JC.Server.Attributes;
using JC.Server.Models;
using JC.Server.Modules.Master.UoMs;
using JC.Server.Modules.Purchase.PurchaseOrders;
using JC.Server.Services;
using JC.Server.Shared.Classes;
using Microsoft.AspNetCore.Mvc;
using System.ComponentModel.DataAnnotations;
using static JC.Server.Shared.DTOs.Pagination;

namespace JC.Server.Modules.Master.Categories
{
    public class CategoryService : ICategoryService
    {
        private readonly ICategoryRepository _repo;
        private readonly ICurrentUserService _currentUser;

        public CategoryService(ICategoryRepository repo, ICurrentUserService currentUser)
        {
            _repo = repo;
            _currentUser = currentUser;
        }

        public async Task<IEnumerable<CategoryDto>> GetAllAsync(bool isMasterPage = false)
        {
            var categories = await _repo.GetAllAsync(isMasterPage);
            return categories.Select(MapToDto);
        }

        public async Task<CategoryDto?> GetByIdAsync(int id)
        {
            var category = await _repo.GetByIdAsync(id);
            if (category == null) return null;
            return MapToDto(category);
        }

        public async Task<CategoryDto> CreateAsync(CreateCategoryDto dto)
        {
            var categoryCode = dto.CategoryCode.Trim().ToUpperInvariant();

            if (string.IsNullOrWhiteSpace(categoryCode))
                throw new ValidationException("Category Code cannot be empty.");

            // Check if category code already exists
            if (await _repo.ExistsByCodeAsync(categoryCode))
            {
                throw new InvalidOperationException($"Category with code '{categoryCode}' already exists");
            }

            var now = DateTime.UtcNow;
            var category = new Category
            {
                CategoryCode = categoryCode,
                CategoryName = dto.CategoryName.Trim(),
                Description = dto.Description?.Trim(),
                isActive = dto.isActive,
                UpdatedAt = now,
                UpdatedBy = _currentUser.GetCurrentUserName(),
            };

            await _repo.AddAsync(category);

            return MapToDto(category);
        }

        public async Task UpdateAsync(int id, UpdateCategoryDto dto)
        {
            var category = await _repo.GetByIdAsync(id);
            if (category == null) throw new KeyNotFoundException("Category not found");

            if(dto.CategoryCode != null)
            {
                // Check if the new category code already exists (excluding current category)
                var newCategoryCode = dto.CategoryCode.Trim().ToUpperInvariant();

                if (string.IsNullOrWhiteSpace(newCategoryCode))
                    throw new ValidationException("Category Code cannot be empty.");

                if (newCategoryCode != category.CategoryCode && await _repo.ExistsByCodeAsync(newCategoryCode, id))
                {
                    throw new InvalidOperationException($"Category with code '{newCategoryCode}' already exists");
                }
                category.CategoryCode = newCategoryCode;
            }

            category.CategoryName = dto.CategoryName?.Trim() ?? category.CategoryName;
            category.Description = dto.Description?.Trim() ?? category.Description;
            category.isActive = dto.isActive ?? category.isActive;
            category.UpdatedAt = DateTime.UtcNow;
            category.UpdatedBy = _currentUser.GetCurrentUserName();

            await _repo.UpdateAsync(category);
        }

        public async Task DeleteAsync(int id)
        {
            var category = await _repo.GetByIdAsync(id);
            if (category == null) throw new KeyNotFoundException("Category not found");

            await _repo.DeleteAsync(category);
        }

        public async Task ToggleStatusAsync(int id)
        {
            var entity = await _repo.GetByIdAsync(id);
            if (entity == null)
                throw new KeyNotFoundException("Category not found");

            entity.isActive = !entity.isActive;

            await _repo.ToggleStatusAsync(entity);
        }

        private static CategoryDto MapToDto(Category c)
        {
            return new CategoryDto
            {
                CategoryID = c.CategoryID,
                CategoryCode = c.CategoryCode,
                CategoryName = c.CategoryName,
                Description = c.Description,
                isActive = c.isActive,
            };
        }

        public async Task BulkUpdateAsync(Stream fileStream)
        {
            var list = new List<UpdateCategoryDto>();

            using var workbook = new XLWorkbook(fileStream);

            // Check if Category sheet exists
            if (!workbook.Worksheets.Contains("Category"))
            {
                throw new InvalidOperationException("Excel file does not contain 'Category' sheet");
            }

            var worksheet = workbook.Worksheet("Category");
            var range = worksheet.RangeUsed();

            // Check if the worksheet has any used cells
            if (range == null)
            {
                throw new InvalidOperationException("Category sheet is empty");
            }

            var rows = range.RowsUsed().Skip(1); // Skip header row

            foreach (var row in rows)
            {
                // Read cell values
                var code = row.Cell(1).GetString().Trim();
                var name = row.Cell(2).GetString().Trim();
                var description = row.Cell(3).GetString().Trim();
                var isActiveValue = row.Cell(4).GetString().Trim();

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

                // Create DTO
                var dto = new UpdateCategoryDto
                {
                    CategoryCode = code,
                    CategoryName = string.IsNullOrWhiteSpace(name) ? null : name,
                    Description = string.IsNullOrWhiteSpace(description) ? null : description,
                    isActive = isActive
                };

                list.Add(dto);
            }

            var duplicates = list
                    .GroupBy(x => x.CategoryCode?.Trim().ToUpperInvariant())
                    .Where(g => !string.IsNullOrWhiteSpace(g.Key) && g.Count() > 1)
                    .Select(g => g.Key)
                    .ToList();

            if (duplicates.Any())
            {
                throw new InvalidOperationException(
                    $"Duplicate Category codes found in Excel file: {string.Join(", ", duplicates)}");
            }

            var now = DateTime.UtcNow;
            var currentUserName = _currentUser.GetCurrentUserName();

            foreach (var row in list)
            {
                var code = row.CategoryCode?.Trim().ToUpperInvariant();

                if (string.IsNullOrWhiteSpace(code)) continue;

                var entity = await _repo.GetByCodeAsync(code);

                if (entity != null)
                {
                    entity.CategoryName = row.CategoryName ?? entity.CategoryName;
                    entity.Description = row.Description ?? entity.Description;
                    entity.isActive = row.isActive ?? entity.isActive;
                    entity.UpdatedBy = currentUserName;
                    entity.UpdatedAt = now;

                    await _repo.UpdateAsync(entity);
                }
                else
                {
                    var newCategory = new Category()
                    {
                        CategoryCode = code,
                        CategoryName = row.CategoryName ?? string.Empty,
                        Description = row.Description,
                        isActive = row.isActive ?? true,
                        UpdatedAt = now,
                        UpdatedBy = currentUserName
                    };

                    await _repo.AddAsync(newCategory);
                }
            }
        }

    }
}

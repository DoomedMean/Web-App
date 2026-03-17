using JC.Server.Attributes;
using JC.Server.Models;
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

            category.CategoryName = dto.CategoryName.Trim();
            category.Description = dto.Description?.Trim();
            category.isActive = dto.isActive;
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
    }
}

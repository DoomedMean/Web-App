using JC.Server.Models;
using JC.Server.Services;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace JC.Server.Modules.ItemConditions
{
    public class ItemConditionService : IItemConditionService
    {
        private readonly IItemConditionRepository _repository;
        private readonly ICurrentUserService _currentUserService;

        public ItemConditionService(
            IItemConditionRepository repository,
            ICurrentUserService currentUserService)
        {
            _repository = repository;
            _currentUserService = currentUserService;
        }

        public async Task<IEnumerable<ItemConditionDto>> GetAllAsync()
        {
            var conditions = await _repository.GetAllAsync();
            return conditions.Select(MapToDto);
        }

        public async Task<ItemConditionDto?> GetByIdAsync(int id)
        {
            var condition = await _repository.GetByIdAsync(id);
            return condition == null ? null : MapToDto(condition);
        }

        public async Task<ItemConditionDto> CreateAsync(CreateItemConditionDto dto)
        {
            // Validate unique code
            if (await _repository.ExistsByCodeAsync(dto.ItemConditionCode))
            {
                throw new InvalidOperationException($"Item Condition with code '{dto.ItemConditionCode}' already exists.");
            }

            var currentUser = _currentUserService.GetCurrentUserName();
            var now = DateTime.Now;

            var entity = new ItemCondition
            {
                ItemConditionCode = dto.ItemConditionCode.Trim().ToUpper(),
                ItemConditionName = dto.ItemConditionName.Trim(),
                Description = dto.Description?.Trim(),
                isActive = dto.isActive,
                UpdatedAt = now,
                UpdatedBy = currentUser
            };

            await _repository.AddAsync(entity);
            return MapToDto(entity);
        }

        public async Task<ItemConditionDto> UpdateAsync(int id, UpdateItemConditionDto dto)
        {
            var entity = await _repository.GetByIdAsync(id);
            if (entity == null)
            {
                throw new InvalidOperationException("Item Condition not found.");
            }

            // Validate unique code (excluding current record)
            if (await _repository.ExistsByCodeAsync(dto.ItemConditionCode, id))
            {
                throw new InvalidOperationException($"Item Condition with code '{dto.ItemConditionCode}' already exists.");
            }

            var currentUser = _currentUserService.GetCurrentUserName();
            var now = DateTime.Now;

            entity.ItemConditionCode = dto.ItemConditionCode.Trim().ToUpper();
            entity.ItemConditionName = dto.ItemConditionName.Trim();
            entity.Description = dto.Description?.Trim();
            entity.isActive = dto.isActive;
            entity.UpdatedAt = now;
            entity.UpdatedBy = currentUser;

            await _repository.UpdateAsync(entity);
            return MapToDto(entity);
        }

        public async Task DeleteAsync(int id)
        {
            var entity = await _repository.GetByIdAsync(id);
            if (entity == null)
            {
                throw new InvalidOperationException("Item Condition not found.");
            }

            await _repository.DeleteAsync(id);
        }

        private static ItemConditionDto MapToDto(ItemCondition entity)
        {
            return new ItemConditionDto
            {
                ItemConditionID = entity.ItemConditionID,
                ItemConditionCode = entity.ItemConditionCode,
                ItemConditionName = entity.ItemConditionName,
                Description = entity.Description,
                isActive = entity.isActive,
                UpdatedAt = entity.UpdatedAt,
                UpdatedBy = entity.UpdatedBy
            };
        }
    }
}

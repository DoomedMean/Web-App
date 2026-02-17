using JC.Server.Models;
using JC.Server.Services;
using System.ComponentModel.DataAnnotations;

namespace JC.Server.Modules.ItemConditions
{
    public class ItemConditionService : IItemConditionService
    {
        private readonly IItemConditionRepository _repo;
        private readonly ICurrentUserService _currentUserService;

        public ItemConditionService(
            IItemConditionRepository repository,
            ICurrentUserService currentUserService)
        {
            _repo = repository;
            _currentUserService = currentUserService;
        }

        public async Task<IEnumerable<ItemConditionDto>> GetAllAsync(bool isMasterPage = false)
        {
            var conditions = await _repo.GetAllAsync(isMasterPage);
            return conditions.Select(MapToDto);
        }

        public async Task<ItemConditionDto?> GetByIdAsync(int id)
        {
            var condition = await _repo.GetByIdAsync(id);
            return condition == null ? null : MapToDto(condition);
        }

        public async Task<ItemConditionDto> CreateAsync(CreateItemConditionDto dto)
        {
            var itCode = dto.ItemConditionCode?.Trim().ToUpperInvariant();

            if (string.IsNullOrWhiteSpace(itCode))
                throw new ValidationException("Item Condition Code cannot be empty.");

            // Validate unique code
            if (await _repo.ExistsByCodeAsync(itCode))
            {
                throw new InvalidOperationException($"Item Condition with code '{dto.ItemConditionCode}' already exists.");
            }

            var currentUser = _currentUserService.GetCurrentUserName();
            var now = DateTime.Now;

            var entity = new ItemCondition
            {
                ItemConditionCode = itCode,
                ItemConditionName = dto.ItemConditionName?.Trim() ?? string.Empty,
                Description = dto.Description?.Trim(),
                isActive = dto.isActive,
                UpdatedAt = now,
                UpdatedBy = currentUser
            };

            await _repo.AddAsync(entity);
            return MapToDto(entity);
        }

        public async Task UpdateAsync(int id, UpdateItemConditionDto dto)
        {
            var entity = await _repo.GetByIdAsync(id);
            if (entity == null)
            {
                throw new InvalidOperationException("Item Condition not found.");
            }

            if(dto.ItemConditionCode != null)
            {
                var newitCode = dto.ItemConditionCode?.Trim().ToUpperInvariant();

                if (string.IsNullOrWhiteSpace(newitCode))
                    throw new ValidationException("Item Condition Code cannot be empty.");

                // Validate unique code (excluding current record)
                if (await _repo.ExistsByCodeAsync(newitCode, id))
                {
                    throw new InvalidOperationException($"Item Condition with code '{dto.ItemConditionCode}' already exists.");
                }
                entity.ItemConditionCode = newitCode;
            }

            var currentUser = _currentUserService.GetCurrentUserName();
            var now = DateTime.Now;

            entity.ItemConditionName = dto.ItemConditionName?.Trim() ?? string.Empty;
            entity.Description = dto.Description?.Trim();
            entity.isActive = dto.isActive;
            entity.UpdatedAt = now;
            entity.UpdatedBy = currentUser;

            await _repo.UpdateAsync(entity);
        }

        public async Task DeleteAsync(int id)
        {
            var entity = await _repo.GetByIdAsync(id);
            if (entity == null)
            {
                throw new InvalidOperationException("Item Condition not found.");
            }

            await _repo.DeleteAsync(entity);
        }

        public async Task ToggleStatusAsync(int id)
        {
            var entity = await _repo.GetByIdAsync(id);
            if (entity == null)
                throw new KeyNotFoundException("Item Condition not found");

            entity.isActive = !entity.isActive;

            await _repo.ToggleStatusAsync(entity);
        }
        private static ItemConditionDto MapToDto(ItemCondition entity)
        {
            return new ItemConditionDto
            {
                ItemConditionID = entity.ItemConditionID,
                ItemConditionCode = entity.ItemConditionCode,
                ItemConditionName = entity.ItemConditionName,
                Description = entity.Description,
                isActive = entity.isActive
            };
        }
    }
}

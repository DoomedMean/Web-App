using JC.Server.Models;
using JC.Server.Services;
using System;
using System.ComponentModel.DataAnnotations;

namespace JC.Server.Modules.PurchaseOrderTypes
{
    public class PurchaseOrderTypeService : IPurchaseOrderTypeService
    {
        private readonly IPurchaseOrderTypeRepository _repository;
        private readonly ICurrentUserService _currentUserService;

        public PurchaseOrderTypeService(
            IPurchaseOrderTypeRepository repository,
            ICurrentUserService currentUserService)
        {
            _repository = repository;
            _currentUserService = currentUserService;
        }

        public async Task<IEnumerable<PurchaseOrderTypeDto>> GetAllAsync()
        {
            var types = await _repository.GetAllAsync();
            return types.Select(MapToDto);
        }

        public async Task<PurchaseOrderTypeDto?> GetByIdAsync(int id)
        {
            var type = await _repository.GetByIdAsync(id);
            return type == null ? null : MapToDto(type);
        }

        public async Task<PurchaseOrderTypeDto> CreateAsync(CreatePurchaseOrderTypeDto dto)
        {
            var poTypeCode = dto.PurchaseOrderTypeCode.Trim().ToUpperInvariant();

            if (string.IsNullOrWhiteSpace(poTypeCode))
                throw new ValidationException("Purchase Order Type Code cannot be empty.");

            // Validate unique code
            if (await _repository.ExistsByCodeAsync(poTypeCode))
            {
                throw new InvalidOperationException($"Purchase Order Type with code '{dto.PurchaseOrderTypeCode}' already exists.");
            }

            var currentUser = _currentUserService.GetCurrentUserName();
            var now = DateTime.Now;

            var entity = new PurchaseOrderType
            {
                PurchaseOrderTypeCode = poTypeCode,
                PurchaseOrderTypeName = dto.PurchaseOrderTypeName.Trim(),
                Description = dto.Description?.Trim(),
                IsActive = dto.IsActive,
                UpdatedAt = now,
                UpdatedBy = currentUser
            };

            await _repository.AddAsync(entity);
            return MapToDto(entity);
        }

        public async Task<PurchaseOrderTypeDto> UpdateAsync(int id, UpdatePurchaseOrderTypeDto dto)
        {
            var entity = await _repository.GetByIdAsync(id);
            if (entity == null)
            {
                throw new InvalidOperationException("Purchase Order Type not found.");
            }

            if(dto.PurchaseOrderTypeCode != null)
            {
                var newPOTypeCode = dto.PurchaseOrderTypeCode.Trim().ToUpperInvariant();

                if (string.IsNullOrWhiteSpace(newPOTypeCode))
                    throw new ValidationException("Purchase Order Code cannot be empty.");

                // Validate unique code (excluding current record)
                if (newPOTypeCode != entity.PurchaseOrderTypeCode && await _repository.ExistsByCodeAsync(newPOTypeCode, id))
                {
                    throw new InvalidOperationException($"Purchase Order Type with code '{dto.PurchaseOrderTypeCode}' already exists.");
                }
                entity.PurchaseOrderTypeCode = newPOTypeCode;
            }

            var currentUser = _currentUserService.GetCurrentUserName();
            var now = DateTime.Now;

            entity.PurchaseOrderTypeName = dto.PurchaseOrderTypeName.Trim();
            entity.Description = dto.Description?.Trim();
            entity.IsActive = dto.IsActive;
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
                throw new KeyNotFoundException("Purchase Order Type not found.");
            }

            await _repository.DeleteAsync(id);
        }

        private static PurchaseOrderTypeDto MapToDto(PurchaseOrderType entity)
        {
            return new PurchaseOrderTypeDto
            {
                PurchaseOrderTypeID = entity.PurchaseOrderTypeID,
                PurchaseOrderTypeCode = entity.PurchaseOrderTypeCode,
                PurchaseOrderTypeName = entity.PurchaseOrderTypeName,
                Description = entity.Description,
                IsActive = entity.IsActive,
                UpdatedAt = entity.UpdatedAt,
                UpdatedBy = entity.UpdatedBy
            };
        }
    }
}

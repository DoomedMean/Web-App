using JC.Server.Models;
using JC.Server.Services;
using System.ComponentModel.DataAnnotations;

namespace JC.Server.Modules.Master.PurchaseOrderTypes
{
    public class PurchaseOrderTypeService : IPurchaseOrderTypeService
    {
        private readonly IPurchaseOrderTypeRepository _repo;
        private readonly ICurrentUserService _currentUserService;

        public PurchaseOrderTypeService(
            IPurchaseOrderTypeRepository repository,
            ICurrentUserService currentUserService)
        {
            _repo = repository;
            _currentUserService = currentUserService;
        }

        public async Task<IEnumerable<PurchaseOrderTypeDto>> GetAllAsync(bool isMasterPage = false)
        {
            var types = await _repo.GetAllAsync(isMasterPage);
            return types.Select(MapToDto);
        }

        public async Task<PurchaseOrderTypeDto?> GetByIdAsync(int id)
        {
            var type = await _repo.GetByIdAsync(id);
            return type == null ? null : MapToDto(type);
        }

        public async Task<PurchaseOrderTypeDto> CreateAsync(CreatePurchaseOrderTypeDto dto)
        {
            var poTypeCode = dto.PurchaseOrderTypeCode.Trim().ToUpperInvariant();

            if (string.IsNullOrWhiteSpace(poTypeCode))
                throw new ValidationException("Purchase Order Type Code cannot be empty.");

            // Validate unique code
            if (await _repo.ExistsByCodeAsync(poTypeCode))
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
                isActive = dto.IsActive,
                UpdatedAt = now,
                UpdatedBy = currentUser
            };

            await _repo.AddAsync(entity);
            return MapToDto(entity);
        }

        public async Task UpdateAsync(int id, UpdatePurchaseOrderTypeDto dto)
        {
            var entity = await _repo.GetByIdAsync(id);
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
                if (newPOTypeCode != entity.PurchaseOrderTypeCode && await _repo.ExistsByCodeAsync(newPOTypeCode, id))
                {
                    throw new InvalidOperationException($"Purchase Order Type with code '{dto.PurchaseOrderTypeCode}' already exists.");
                }
                entity.PurchaseOrderTypeCode = newPOTypeCode;
            }

            var currentUser = _currentUserService.GetCurrentUserName();
            var now = DateTime.Now;

            entity.PurchaseOrderTypeName = dto.PurchaseOrderTypeName.Trim();
            entity.Description = dto.Description?.Trim();
            entity.isActive = dto.IsActive;
            entity.UpdatedAt = now;
            entity.UpdatedBy = currentUser;

            await _repo.UpdateAsync(entity);
        }

        public async Task DeleteAsync(int id)
        {
            var entity = await _repo.GetByIdAsync(id);
            if (entity == null)
            {
                throw new KeyNotFoundException("Purchase Order Type not found.");
            }

            await _repo.DeleteAsync(entity);
        }

        public async Task ToggleStatusAsync(int id)
        {
            var entity = await _repo.GetByIdAsync(id);
            if (entity == null)
                throw new KeyNotFoundException("Product not found");

            entity.isActive = !entity.isActive;

            await _repo.ToggleStatusAsync(entity);
        }

        private static PurchaseOrderTypeDto MapToDto(PurchaseOrderType entity)
        {
            return new PurchaseOrderTypeDto
            {
                PurchaseOrderTypeID = entity.PurchaseOrderTypeID,
                PurchaseOrderTypeCode = entity.PurchaseOrderTypeCode,
                PurchaseOrderTypeName = entity.PurchaseOrderTypeName,
                Description = entity.Description,
                IsActive = entity.isActive
            };
        }
    }
}

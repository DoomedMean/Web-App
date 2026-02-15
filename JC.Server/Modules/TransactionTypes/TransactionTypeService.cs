using JC.Server.Models;
using JC.Server.Services;
using System.ComponentModel.DataAnnotations;
using System.Reflection.Emit;

namespace JC.Server.Modules.TransactionTypes
{
    public class TransactionTypeService : ITransactionTypeService
    {
        private readonly ITransactionTypeRepository _repository;
        private readonly ICurrentUserService _currentUserService;

        public TransactionTypeService(
            ITransactionTypeRepository repository,
            ICurrentUserService currentUserService)
        {
            _repository = repository;
            _currentUserService = currentUserService;
        }

        public async Task<IEnumerable<TransactionTypeDto>> GetAllAsync()
        {
            var types = await _repository.GetAllAsync();
            return types.Select(MapToDto);
        }

        public async Task<TransactionTypeDto?> GetByIdAsync(int id)
        {
            var type = await _repository.GetByIdAsync(id);
            return type == null ? null : MapToDto(type);
        }

        public async Task<TransactionTypeDto> CreateAsync(CreateTransactionTypeDto dto)
        {
            var ttcode = dto.TransactionTypeCode?.Trim().ToUpperInvariant();
            var currentUser = _currentUserService.GetCurrentUserName();

            if (string.IsNullOrWhiteSpace(ttcode))
                throw new ValidationException("Transaction Type Code cannot be empty.");

            // Validate unique code
            if (await _repository.ExistsByCodeAsync(ttcode))
            {
                throw new InvalidOperationException($"Transaction Type with code '{dto.TransactionTypeCode}' already exists.");
            }

            var now = DateTime.Now;

            var entity = new TransactionType
            {
                TransactionTypeCode = ttcode,
                TransactionTypeName = dto.TransactionTypeName.Trim(),
                Description = dto.Description,
                AffectStock = dto.AffectStock,
                CreatedAt = now,
                CreatedBy = currentUser,
                UpdatedAt = now,
                UpdatedBy = currentUser
            };

            await _repository.AddAsync(entity);
            return MapToDto(entity);
        }

        public async Task<TransactionTypeDto> UpdateAsync(int id, UpdateTransactionTypeDto dto)
        {
            var entity = await _repository.GetByIdAsync(id);

            if (entity == null)
            {
                throw new InvalidOperationException("Transaction Type not found.");
            }

            if (dto.TransactionTypeCode != null)
            {
                var newttcode = dto.TransactionTypeCode?.Trim().ToUpperInvariant();

                if (string.IsNullOrWhiteSpace(newttcode))
                    throw new ValidationException("Transaction Code cannot be empty.");

                // Validate unique code (excluding current record)
                if (newttcode != entity.TransactionTypeCode && await _repository.ExistsByCodeAsync(newttcode, id))
                {
                    throw new InvalidOperationException($"Transaction Type with code '{dto.TransactionTypeCode}' already exists.");
                }
                entity.TransactionTypeCode = newttcode;
            }

            var currentUser = _currentUserService.GetCurrentUserName();
            var now = DateTime.Now;

            entity.TransactionTypeName = dto.TransactionTypeName.Trim();
            entity.Description = dto.Description?.Trim();
            entity.AffectStock = dto.AffectStock;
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
                throw new KeyNotFoundException("Transaction Type not found.");
            }

            await _repository.DeleteAsync(id);
        }

        private static TransactionTypeDto MapToDto(TransactionType entity)
        {
            return new TransactionTypeDto
            {
                TransactionTypeID = entity.TransactionTypeID,
                TransactionTypeCode = entity.TransactionTypeCode,
                TransactionTypeName = entity.TransactionTypeName,
                Description = entity.Description,
                AffectStock = entity.AffectStock,
                CreatedAt = entity.CreatedAt,
                CreatedBy = entity.CreatedBy,
                UpdatedAt = entity.UpdatedAt,
                UpdatedBy = entity.UpdatedBy
            };
        }
    }
}

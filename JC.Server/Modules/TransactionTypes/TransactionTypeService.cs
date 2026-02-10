using JC.Server.Models;
using JC.Server.Services;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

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
            // Validate unique code
            if (await _repository.ExistsByCodeAsync(dto.TransactionTypeCode))
            {
                throw new InvalidOperationException($"Transaction Type with code '{dto.TransactionTypeCode}' already exists.");
            }

            var currentUser = _currentUserService.GetCurrentUserName();
            var now = DateTime.Now;

            var entity = new TransactionType
            {
                TransactionTypeCode = dto.TransactionTypeCode.Trim().ToUpper(),
                TransactionTypeName = dto.TransactionTypeName.Trim(),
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

            // Validate unique code (excluding current record)
            if (await _repository.ExistsByCodeAsync(dto.TransactionTypeCode, id))
            {
                throw new InvalidOperationException($"Transaction Type with code '{dto.TransactionTypeCode}' already exists.");
            }

            var currentUser = _currentUserService.GetCurrentUserName();
            var now = DateTime.Now;

            entity.TransactionTypeCode = dto.TransactionTypeCode.Trim().ToUpper();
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
                throw new InvalidOperationException("Transaction Type not found.");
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

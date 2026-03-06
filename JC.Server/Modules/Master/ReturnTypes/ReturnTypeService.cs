using JC.Server.Models;
using JC.Server.Services;
using System.ComponentModel.DataAnnotations;

namespace JC.Server.Modules.Master.ReturnTypes
{
    public class ReturnTypeService : IReturnTypeService
    {
        private readonly IReturnTypeRepository _repo;
        private readonly ICurrentUserService _currentUser;

        public ReturnTypeService(IReturnTypeRepository repo, ICurrentUserService currentUser)
        {
            _repo = repo;
            _currentUser = currentUser;
        }

        public async Task<IEnumerable<ReturnTypeDto>> GetAllAsync(bool isMasterPage = false)
        {
            var ReturnType = await _repo.GetAllAsync(isMasterPage);
            return ReturnType.Select(MapToDto);
        }

        public async Task<ReturnTypeDto?> GetByIdAsync(int id)
        {
            var ReturnType = await _repo.GetByIdAsync(id);
            if (ReturnType == null) return null;
            return MapToDto(ReturnType);
        }

        public async Task<ReturnTypeDto> CreateAsync(CreateReturnTypeDto dto)
        {
            var ReturnTypeCode = dto.ReturnTypeCode.Trim();

            if (string.IsNullOrWhiteSpace(ReturnTypeCode))
                throw new ValidationException("Return Type code cannot be empty.");

            // Check if ReturnType code already exists
            if (await _repo.ExistsByCodeAsync(ReturnTypeCode))
            {
                throw new InvalidOperationException($"Return Type with code '{dto.ReturnTypeCode}' already exists");
            }

            var now = DateTime.UtcNow;
            var ReturnType = new ReturnType
            {
                ReturnTypeCode = ReturnTypeCode,
                ReturnTypeName = dto.ReturnTypeName.Trim(),
                Description = dto.Description?.Trim(),
                isActive = dto.IsActive,
                UpdatedAt = now,
                UpdatedBy = _currentUser.GetCurrentUserName(),
            };

            await _repo.AddAsync(ReturnType);

            return MapToDto(ReturnType);
        }

        public async Task UpdateAsync(int id, UpdateReturnTypeDto dto)
        {
            var ReturnType = await _repo.GetByIdAsync(id);
            if (ReturnType == null) throw new KeyNotFoundException("ReturnType not found");

            // Check if the new ReturnType code already exists (excluding current ReturnType)
            if (dto.ReturnTypeCode != null)
            {
                var newReturnTypeCode = dto.ReturnTypeCode.Trim();

                if (string.IsNullOrWhiteSpace(newReturnTypeCode))
                    throw new ValidationException("ReturnType Code cannot be empty.");

                if (newReturnTypeCode != ReturnType.ReturnTypeCode && await _repo.ExistsByCodeAsync(newReturnTypeCode, id))
                {
                    throw new InvalidOperationException($"ReturnType with code '{newReturnTypeCode}' already exists");
                }
                ReturnType.ReturnTypeCode = newReturnTypeCode;
            }

            ReturnType.ReturnTypeName = dto.ReturnTypeName?.Trim() ?? ReturnType.ReturnTypeName;
            ReturnType.Description = dto.Description?.Trim() ?? ReturnType.Description;
            ReturnType.isActive = dto.IsActive ?? ReturnType.isActive;
            ReturnType.UpdatedAt = DateTime.UtcNow;
            ReturnType.UpdatedBy = _currentUser.GetCurrentUserName();

            await _repo.UpdateAsync(ReturnType);
        }

        public async Task DeleteAsync(int id)
        {
            var ReturnType = await _repo.GetByIdAsync(id);
            if (ReturnType == null) throw new KeyNotFoundException("ReturnType not found");

            await _repo.DeleteAsync(ReturnType);
        }

        public async Task ToggleStatusAsync(int id)
        {
            var entity = await _repo.GetByIdAsync(id);
            if (entity == null)
                throw new KeyNotFoundException("ReturnType not found");

            entity.isActive = !entity.isActive;

            await _repo.ToggleStatusAsync(entity);
        }

        private static ReturnTypeDto MapToDto(ReturnType rt)
        {
            return new ReturnTypeDto
            {
                ReturnTypeID = rt.ReturnTypeID,
                ReturnTypeCode = rt.ReturnTypeCode,
                ReturnTypeName = rt.ReturnTypeName!,
                Description = rt.Description,
                isActive = rt.isActive,
            };
        }        
    }
}

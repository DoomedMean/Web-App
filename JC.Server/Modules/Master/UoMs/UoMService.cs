using JC.Server.Models;
using JC.Server.Services;
using System.ComponentModel.DataAnnotations;

namespace JC.Server.Modules.Master.UoMs
{
    public class UoMService : IUoMService
    {
        private readonly IUoMRepository _repo;
        private readonly ICurrentUserService _currentUser;

        public UoMService(IUoMRepository repo, ICurrentUserService currentUser)
        {
            _repo = repo;
            _currentUser = currentUser;
        }

        public async Task<IEnumerable<UoMDto>> GetAllAsync(bool isMasterPage = false)
        {
            var uoms = await _repo.GetAllAsync(isMasterPage);

            return uoms.Select(MapToDto);
        }

        public async Task<UoMDto?> GetByIdAsync(int id)
        {
            var uom = await _repo.GetByIdAsync(id);
            if (uom == null) return null;
            return MapToDto(uom);
        }

        public async Task<UoMDto> CreateAsync(CreateUoMDto dto)
        {
            var uomCode = dto.UomCode?.Trim().ToUpperInvariant();

            if (string.IsNullOrWhiteSpace(uomCode))
                throw new ValidationException("UoM Code cannot be empty.");

            // Check if UOM code already exists
            if (await _repo.ExistsByCodeAsync(uomCode))
            {
                throw new InvalidOperationException($"UoM code '{uomCode}' already exists");
            }

            var now = DateTime.UtcNow;
            var currentUserName = _currentUser.GetCurrentUserName();

            var uom = new UoM
            {
                UomCode = uomCode,
                UomName = dto.UomName.Trim(),
                Description = dto.Description?.Trim(),
                isActive = dto.IsActive,
                CreatedAt = now,
                CreatedBy = currentUserName,
                UpdatedAt = now,
                UpdatedBy = currentUserName,
            };

            await _repo.AddAsync(uom);

            return MapToDto(uom);
        }

        public async Task UpdateAsync(int id, UpdateUoMDto dto)
        {
            var uom = await _repo.GetByIdAsync(id);
            if (uom == null) throw new KeyNotFoundException("UoM not found");

            // Check if the new UoM code already exists (excluding current UoM)
            if (dto.UomCode != null)
            {
                var newUomCode = dto.UomCode?.Trim().ToUpperInvariant();

                if (string.IsNullOrWhiteSpace(newUomCode))
                    throw new ValidationException("UoM Code cannot be empty.");

                if (newUomCode != uom.UomCode && await _repo.ExistsByCodeAsync(newUomCode, id))
                {
                    throw new InvalidOperationException($"UoM code '{newUomCode}' already exists");
                }
                uom.UomCode = newUomCode;
            }

            uom.UomName = dto.UomName?.Trim() ?? uom.UomName;
            uom.Description = dto.Description?.Trim() ?? uom.Description;
            uom.isActive = dto.IsActive ?? uom.isActive;
            uom.UpdatedAt = DateTime.UtcNow;
            uom.UpdatedBy = _currentUser.GetCurrentUserName();

            await _repo.UpdateAsync(uom);
        }

        public async Task DeleteAsync(int id)
        {
            var entity = await _repo.GetByIdAsync(id);
            if (entity == null) throw new KeyNotFoundException("UoM not found");

            await _repo.DeleteAsync(entity);
        }

        public async Task ToggleStatusAsync(int id)
        {
            var entity = await _repo.GetByIdAsync(id);
            if (entity == null)
                throw new KeyNotFoundException("UoM not found");

            entity.isActive = !entity.isActive;

            await _repo.ToggleStatusAsync(entity);
        }

        private static UoMDto MapToDto(UoM u)
        {
            return new UoMDto
            {
                UomID = u.UomID,
                UomCode = u.UomCode,
                UomName = u.UomName,
                Description = u.Description,
                IsActive = u.isActive
            };
        }
    }
}

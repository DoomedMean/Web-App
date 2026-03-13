using JC.Server.Models;
using JC.Server.Services;
using System.ComponentModel.DataAnnotations;

namespace JC.Server.Modules.Master.Bins
{
    public class BinService : IBinService
    {
        private readonly IBinRepository _repo;
        private readonly ICurrentUserService _currentUser;

        public BinService(IBinRepository repo, ICurrentUserService currentUser)
        {
            _repo = repo;
            _currentUser = currentUser;
        }

        public async Task<IEnumerable<BinDto>> GetAllAsync(bool isMasterPage = false)
        {
            var bins = await _repo.GetAllAsync(isMasterPage);
            return bins.Select(MapToDto);
        }

        public async Task<BinDto?> GetByIdAsync(int id)
        {
            var bin = await _repo.GetByIdAsync(id);
            if (bin == null) return null;
            return MapToDto(bin);
        }

        public async Task<BinDto> CreateAsync(CreateBinDto dto)
        {
            var binName = dto.BinName.Trim().ToUpperInvariant();

            if (string.IsNullOrWhiteSpace(binName))
                throw new ValidationException("Bin Name cannot be empty.");

            // Check if bin name already exists
            if (await _repo.ExistsByNameAsync(dto.LocationID, binName))
            {
                throw new InvalidOperationException($"Bin with name '{binName}' already exists");
            }

            var now = DateTime.UtcNow;
            var bin = new Bin
            {
                BinName = dto.BinName.Trim(),
                LocationID = dto.LocationID,
                Description = dto.Description?.Trim(),
                isActive = dto.IsActive,
                UpdatedAt = now,
                UpdatedBy = _currentUser.GetCurrentUserName(),
            };

            await _repo.AddAsync(bin);

            return MapToDto(bin);
        }

        public async Task UpdateAsync(int id, UpdateBinDto dto)
        {
            var bin = await _repo.GetByIdAsync(id);
            if (bin == null) throw new KeyNotFoundException("Bin not found");

            if(dto.BinName != null)
            {
                // Check if the new bin name already exists (excluding current bin)
                var newBinName = dto.BinName.Trim().ToUpperInvariant();

                if (string.IsNullOrWhiteSpace(newBinName))
                    throw new ValidationException("Bin Name cannot be empty.");

                if (newBinName != bin.BinName && await _repo.ExistsByNameAsync(dto.LocationID, newBinName, id))
                {
                    throw new InvalidOperationException($"Bin with name '{newBinName}' already exists");
                }
                bin.BinName = newBinName;
            }

            bin.Description = dto.Description?.Trim();
            bin.isActive = dto.IsActive;
            bin.UpdatedAt = DateTime.UtcNow;
            bin.UpdatedBy = _currentUser.GetCurrentUserName();
            await _repo.UpdateAsync(bin);
        }

        public async Task DeleteAsync(int id)
        {
            var entity = await _repo.GetByIdAsync(id);
            if (entity == null) throw new KeyNotFoundException("Bin not found");

            await _repo.DeleteAsync(entity);
        }

        private static BinDto MapToDto(Bin bin)
        {
            return new BinDto
            {
                BinID = bin.BinID,
                BinName = bin.BinName,
                LocationID = bin.LocationID,
                LocationCode = bin.Location?.LocationCode ?? string.Empty,
                LocationName = bin.Location?.LocationName ?? string.Empty,
                Description = bin.Description,
                isActive = bin.isActive
            };
        }

        public async Task ToggleStatusAsync(int id)
        {
            var entity = await _repo.GetByIdAsync(id);
            if (entity == null)
                throw new KeyNotFoundException("Bin not found");

            entity.isActive = !entity.isActive;

            await _repo.ToggleStatusAsync(entity);
        }
    }
}

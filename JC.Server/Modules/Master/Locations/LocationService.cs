using JC.Server.Models;
using JC.Server.Services;
using System.ComponentModel.DataAnnotations;

namespace JC.Server.Modules.Master.Locations
{
    public class LocationService : ILocationService
    {
        private readonly ILocationRepository _repo;
        private readonly ICurrentUserService _currentUserService;

        public LocationService(
            ILocationRepository repository,
            ICurrentUserService currentUserService)
        {
            _repo = repository;
            _currentUserService = currentUserService;
        }

        public async Task<IEnumerable<LocationDto>> GetAllAsync(bool isMasterPage = false)
        {
            var locations = await _repo.GetAllAsync(isMasterPage);
            return locations.Select(MapToDto);
        }

        public async Task<LocationDto?> GetByIdAsync(int id)
        {
            var location = await _repo.GetByIdAsync(id);
            return location == null ? null : MapToDto(location);
        }

        public async Task<LocationDto> CreateAsync(CreateLocationDto dto)
        {
            var locCode = dto.LocationCode.Trim().ToUpperInvariant();

            if (string.IsNullOrWhiteSpace(locCode))
                throw new ValidationException("Location Code cannot be empty.");

            // Validate unique code
            if (await _repo.ExistsByCodeAsync(locCode))
            {
                throw new InvalidOperationException($"Location with code '{dto.LocationCode}' already exists.");
            }

            var currentUser = _currentUserService.GetCurrentUserName();
            var now = DateTime.Now;

            var entity = new Location
            {
                LocationCode = locCode,
                LocationName = dto.LocationName.Trim(),
                Description = dto.Description?.Trim(),
                isActive = dto.IsActive,
                CreatedAt = now,
                CreatedBy = currentUser,
                UpdatedAt = now,
                UpdatedBy = currentUser
            };

            await _repo.AddAsync(entity);
            return MapToDto(entity);
        }

        public async Task UpdateAsync(int id, UpdateLocationDto dto)
        {
            var entity = await _repo.GetByIdAsync(id);
            if (entity == null)
            {
                throw new KeyNotFoundException("Location not found.");
            }

            if(dto.LocationCode != null)
            {
                var newLocCode = dto.LocationCode.Trim().ToUpperInvariant();

                if (string.IsNullOrWhiteSpace(newLocCode))
                    throw new ValidationException("Location Code cannot be empty.");

                // Validate unique code (excluding current record)
                if (dto.LocationCode != entity.LocationCode && await _repo.ExistsByCodeAsync(newLocCode, id))
                {
                    throw new InvalidOperationException($"Location with code '{dto.LocationCode}' already exists.");
                }

                entity.LocationCode = newLocCode;
            }

            var currentUser = _currentUserService.GetCurrentUserName();
            var now = DateTime.Now;

            entity.LocationName = dto.LocationName.Trim();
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
                throw new KeyNotFoundException("Location not found.");
            }

            await _repo.DeleteAsync(entity);
        }

        public async Task ToggleStatusAsync(int id)
        {
            var entity = await _repo.GetByIdAsync(id);
            if (entity == null)
                throw new KeyNotFoundException("Location not found");

            entity.isActive = !entity.isActive;

            await _repo.ToggleStatusAsync(entity);
        }

        private static LocationDto MapToDto(Location entity)
        {
            return new LocationDto
            {
                LocationID = entity.LocationID,
                LocationCode = entity.LocationCode,
                LocationName = entity.LocationName,
                Description = entity.Description,
                IsActive = entity.isActive
            };
        }
    }
}

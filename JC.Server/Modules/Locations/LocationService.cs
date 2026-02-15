using JC.Server.Models;
using JC.Server.Services;
using System.ComponentModel.DataAnnotations;

namespace JC.Server.Modules.Locations
{
    public class LocationService : ILocationService
    {
        private readonly ILocationRepository _repository;
        private readonly ICurrentUserService _currentUserService;

        public LocationService(
            ILocationRepository repository,
            ICurrentUserService currentUserService)
        {
            _repository = repository;
            _currentUserService = currentUserService;
        }

        public async Task<IEnumerable<LocationDto>> GetAllAsync()
        {
            var locations = await _repository.GetAllAsync();
            return locations.Select(MapToDto);
        }

        public async Task<LocationDto?> GetByIdAsync(int id)
        {
            var location = await _repository.GetByIdAsync(id);
            return location == null ? null : MapToDto(location);
        }

        public async Task<LocationDto> CreateAsync(CreateLocationDto dto)
        {
            var locCode = dto.LocationCode.Trim().ToUpperInvariant();

            if (string.IsNullOrWhiteSpace(locCode))
                throw new ValidationException("Location Code cannot be empty.");

            // Validate unique code
            if (await _repository.ExistsByCodeAsync(locCode))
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

            await _repository.AddAsync(entity);
            return MapToDto(entity);
        }

        public async Task<LocationDto> UpdateAsync(int id, UpdateLocationDto dto)
        {
            var entity = await _repository.GetByIdAsync(id);
            if (entity == null)
            {
                throw new KeyNotFoundException("Location not found.");
            }

            if(dto.LocationCode != null)
            {
                var newLocCode = dto.LocationCode.Trim().ToUpperInvariant();

                if (string.IsNullOrWhiteSpace(newLocCode))
                    throw new ValidationException("UoM Code cannot be empty.");

                // Validate unique code (excluding current record)
                if (dto.LocationCode != entity.LocationCode && await _repository.ExistsByCodeAsync(newLocCode, id))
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

            await _repository.UpdateAsync(entity);
            return MapToDto(entity);
        }

        public async Task DeleteAsync(int id)
        {
            var entity = await _repository.GetByIdAsync(id);
            if (entity == null)
            {
                throw new KeyNotFoundException("Location not found.");
            }

            await _repository.DeleteAsync(id);
        }

        private static LocationDto MapToDto(Location entity)
        {
            return new LocationDto
            {
                LocationID = entity.LocationID,
                LocationCode = entity.LocationCode,
                LocationName = entity.LocationName,
                Description = entity.Description,
                IsActive = entity.isActive,
                UpdatedAt = entity.UpdatedAt,
                UpdatedBy = entity.UpdatedBy
            };
        }
    }
}

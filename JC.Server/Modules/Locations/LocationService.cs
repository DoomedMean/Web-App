using JC.Server.Models;
using JC.Server.Services;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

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
            // Validate unique code
            if (await _repository.ExistsByCodeAsync(dto.LocationCode))
            {
                throw new InvalidOperationException($"Location with code '{dto.LocationCode}' already exists.");
            }

            var currentUser = _currentUserService.GetCurrentUserName();
            var now = DateTime.Now;

            var entity = new Location
            {
                LocationCode = dto.LocationCode.Trim().ToUpper(),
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
                throw new InvalidOperationException("Location not found.");
            }

            // Validate unique code (excluding current record)
            if (await _repository.ExistsByCodeAsync(dto.LocationCode, id))
            {
                throw new InvalidOperationException($"Location with code '{dto.LocationCode}' already exists.");
            }

            var currentUser = _currentUserService.GetCurrentUserName();
            var now = DateTime.Now;

            entity.LocationCode = dto.LocationCode.Trim().ToUpper();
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
                throw new InvalidOperationException("Location not found.");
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

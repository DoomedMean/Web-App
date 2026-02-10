using System.Collections.Generic;
using System.Threading.Tasks;

namespace JC.Server.Modules.Locations
{
    public interface ILocationService
    {
        Task<IEnumerable<LocationDto>> GetAllAsync();
        Task<LocationDto?> GetByIdAsync(int id);
        Task<LocationDto> CreateAsync(CreateLocationDto dto);
        Task<LocationDto> UpdateAsync(int id, UpdateLocationDto dto);
        Task DeleteAsync(int id);
    }
}

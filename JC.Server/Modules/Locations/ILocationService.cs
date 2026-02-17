using JC.Server.Data;

namespace JC.Server.Modules.Locations
{
    public interface ILocationService : IGenericMasterService<LocationDto, CreateLocationDto, UpdateLocationDto>
    {
        Task ToggleStatusAsync(int id);
    }
}

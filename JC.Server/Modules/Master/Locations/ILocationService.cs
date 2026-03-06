using JC.Server.Shared.Interfaces;

namespace JC.Server.Modules.Master.Locations
{
    public interface ILocationService : IGenericMasterService<LocationDto, CreateLocationDto, UpdateLocationDto>
    {
        Task ToggleStatusAsync(int id);
    }
}

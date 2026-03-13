using JC.Server.Shared.Interfaces;

namespace JC.Server.Modules.Master.Bins
{
    public interface IBinService : IGenericMasterService<BinDto, CreateBinDto, UpdateBinDto>
    {
        Task ToggleStatusAsync(int id);
    }
}

using JC.Server.Shared.Interfaces;

namespace JC.Server.Modules.Master.Reasons
{
    public interface IReasonService : IGenericMasterService<ReasonDto, CreateReasonDto, UpdateReasonDto>
    {
        Task ToggleStatusAsync(int id);
    }
}

using JC.Server.Data;

namespace JC.Server.Modules.Reasons
{
    public interface IReasonService : IGenericMasterService<ReasonDto, CreateReasonDto, UpdateReasonDto>
    {
        Task ToggleStatusAsync(int id);
    }
}

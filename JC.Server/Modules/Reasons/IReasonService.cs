namespace JC.Server.Modules.Reasons
{
    public interface IReasonService
    {
        Task<IEnumerable<ReasonDto>> GetAllAsync(bool isMasterPage = false);
        Task<ReasonDto?> GetByIdAsync(int id);
        Task<ReasonDto> CreateAsync(CreateReasonDto dto);
        Task<ReasonDto> UpdateAsync(int id, UpdateReasonDto dto);
        Task DeleteAsync(int id);
    }
}

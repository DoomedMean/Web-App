namespace JC.Server.Modules.UoMs
{
    public interface IUoMService
    {
        Task<IEnumerable<UoMDto>> GetAllAsync(bool isMasterPage = false);
        Task<UoMDto?> GetByIdAsync(int id);
        Task<UoMDto> CreateAsync(CreateUoMDto dto);
        Task UpdateAsync(int id, UpdateUoMDto dto);
        Task DeleteAsync(int id);
    }
}
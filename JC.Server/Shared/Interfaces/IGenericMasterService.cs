namespace JC.Server.Shared.Interfaces
{
    public interface IGenericMasterService<TEntityDto, TCreateDto, TUpdateDto>
    {
        Task<IEnumerable<TEntityDto>> GetAllAsync(bool isMasterPage = false);
        Task<TEntityDto?> GetByIdAsync(int id);
        Task<TEntityDto> CreateAsync(TCreateDto entity);
        Task UpdateAsync(int id, TUpdateDto entity);
        Task DeleteAsync(int id);
    }
}

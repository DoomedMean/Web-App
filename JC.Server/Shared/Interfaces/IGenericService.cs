using JC.Server.Shared.DTOs;
using static JC.Server.Shared.DTOs.Pagination;

namespace JC.Server.Shared.Interfaces
{
    public interface IGenericService<TDto, TCreateDto, TFilter>
    {
        Task<IEnumerable<TDto>> GetAllAsync();
        Task<PaginationResult<TDto>> GetByPageAsync(TFilter request);
        Task<TDto?> GetByIdAsync(int id);
        Task<TDto> CreateAsync(TCreateDto dto);
        Task VoidAsync(int id, VoidRequest request);
    }
}
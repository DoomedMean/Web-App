
using static JC.Server.Data.GenericClass;

namespace JC.Server.Modules.SalesReturns
{
    public interface ISalesReturnService
    {
        Task<IEnumerable<SalesReturnDto>> GetAllAsync();
        Task<PaginationResult<SalesReturnDto>> GetByPageAsync(SalesReturnFilterRequest request);
        Task<SalesReturnDto?> GetByIdAsync(int id);
        Task<SalesReturnDto> CreateAsync(CreateSalesReturnDto dto);
        Task UpdateAsync(int id, UpdateSalesReturnDto dto);
        Task DeleteAsync(int id);
    }
}

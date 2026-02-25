
using static JC.Server.Data.GenericClass;

namespace JC.Server.Modules.PurchaseReturns
{
    public interface IPurchaseReturnService
    {
        Task<IEnumerable<PurchaseReturnDto>> GetAllAsync();
        Task<PaginationResult<PurchaseReturnDto>> GetByPageAsync(PurchaseReturnFilterRequest request);
        Task<PurchaseReturnDto?> GetByIdAsync(int id);
        Task<PurchaseReturnDto> CreateAsync(CreatePurchaseReturnDto dto);
        Task UpdateAsync(int id, UpdatePurchaseReturnDto dto);
        Task DeleteAsync(int id);
    }
}

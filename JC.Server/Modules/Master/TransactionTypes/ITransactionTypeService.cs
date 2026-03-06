using System.Collections.Generic;
using System.Threading.Tasks;

namespace JC.Server.Modules.Master.TransactionTypes
{
    public interface ITransactionTypeService
    {
        Task<IEnumerable<TransactionTypeDto>> GetAllAsync();
        Task<TransactionTypeDto?> GetByIdAsync(int id);
        Task<TransactionTypeDto> CreateAsync(CreateTransactionTypeDto dto);
        Task<TransactionTypeDto> UpdateAsync(int id, UpdateTransactionTypeDto dto);
        Task DeleteAsync(int id);
    }
}

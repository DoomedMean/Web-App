using JC.Server.Data;
using JC.Server.Models;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace JC.Server.Modules.TransactionTypes
{
    public interface ITransactionTypeRepository : IGenericMasterRepository<TransactionType>
    {
        Task<TransactionType?> GetByCodeAsync(string code);
        Task<bool> ExistsByCodeAsync(string code, int? excludeId = null);
    }
}

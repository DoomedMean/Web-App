using JC.Server.Shared.Interfaces;
using JC.Server.Models;

namespace JC.Server.Modules.Master.TransactionTypes
{
    public interface ITransactionTypeRepository : IGenericMasterRepository<TransactionType>
    {
        Task<TransactionType?> GetByCodeAsync(string code);
        Task<bool> ExistsByCodeAsync(string code, int? excludeId = null);
    }
}

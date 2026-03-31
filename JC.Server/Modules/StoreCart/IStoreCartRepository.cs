using JC.Server.Shared.Interfaces;
using JC.Server.Models;

namespace JC.Server.Modules.StoreCarts
{
    public interface IStoreCartRepository
    {
        Task<IEnumerable<StoreCart>?> GetByIdAsync(int id);
        Task<StoreCartSummary?> GetCartSummaryAsync(int id);
        void AddItemCart(StoreCart entity);
        void UpdateItemCart(StoreCart entity);
        void Delete(StoreCart entity);
        void AddCartSummary(StoreCartSummary entity);
        void UpdateCartSummary(StoreCartSummary entity);
    }
}

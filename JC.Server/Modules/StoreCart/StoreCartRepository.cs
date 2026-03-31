using JC.Server.Data;
using JC.Server.Models;
using JC.Server.Shared.Classes;
using Microsoft.EntityFrameworkCore;

namespace JC.Server.Modules.StoreCarts
{
    public class StoreCartRepository : IStoreCartRepository
    {
        protected readonly AppDbContext _context;

        public StoreCartRepository(AppDbContext context)
        {
            _context = context;
        }

        #region Admin
        public async Task<IEnumerable<StoreCart>?> GetByIdAsync(int id)
        {
            var cart = await _context.StoreCarts
                .Include(p => p.Product)
                    .ThenInclude(p => p.ProductImages)
                .Where(c => c.StoreCustomerID == id && c.Status == AppEnum.StoreStatusOrder.Active.ToString())
                .ToListAsync();
            return cart;
        }

        public async Task<StoreCartSummary?> GetCartSummaryAsync(int id)
        {
            return await _context.StoreCartSummaries
                .FirstOrDefaultAsync(c => c.StoreCustomerID == id && c.Status == AppEnum.StoreStatusOrder.Active.ToString());
        }

        public void AddItemCart(StoreCart entity)
        {
            _context.StoreCarts.Add(entity);
        }

        public void UpdateItemCart(StoreCart entity)
        {
            _context.StoreCarts.Update(entity);
        }

        public void Delete(StoreCart entity)
        {
            _context.StoreCarts.Remove(entity);
        }

        public void AddCartSummary(StoreCartSummary entity)
        {
            _context.StoreCartSummaries.Add(entity);
        }

        public void UpdateCartSummary(StoreCartSummary entity)
        {
            _context.StoreCartSummaries.Update(entity);
        }
        #endregion
    }
}

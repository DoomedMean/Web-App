using JC.Server.Data;
using JC.Server.Models;
using Microsoft.EntityFrameworkCore;

namespace JC.Server.Modules.Suppliers
{
    public class SupplierRepository : ISupplierRepository
    {
        protected readonly AppDbContext _context;
        public SupplierRepository(AppDbContext context)
        {
            _context = context;
        }

        public async Task<IEnumerable<Supplier>> GetAllAsync()
        {
            return await _context.Suppliers.ToListAsync();
        }

        public async Task<Supplier?> GetByIdAsync(int id)
        {
            var supplier = await _context.Suppliers.FindAsync(id);
            return supplier;
        }

        public async Task<bool> ExistsByCodeAsync(string supplierCode, int? excludeSupplierId = null)
        {
            var query = _context.Suppliers.Where(s => s.SupplierCode.ToUpper() == supplierCode.ToUpper());
            
            if (excludeSupplierId.HasValue)
            {
                query = query.Where(s => s.SupplierID != excludeSupplierId.Value);
            }
            
            return await query.AnyAsync();
        }

        public async Task<bool> ExistsByNameAsync(string supplierName, int? excludeSupplierId = null)
        {
            var query = _context.Suppliers.Where(s => s.SupplierName.ToUpper() == supplierName.ToUpper());
            
            if (excludeSupplierId.HasValue)
            {
                query = query.Where(s => s.SupplierID != excludeSupplierId.Value);
            }
            
            return await query.AnyAsync();
        }

        public async Task AddAsync(Supplier entity)
        {
            await _context.Suppliers.AddAsync(entity);
            await _context.SaveChangesAsync();
        }

        public async Task UpdateAsync(Supplier entity)
        {
            _context.Suppliers.Update(entity);
            await _context.SaveChangesAsync();
        }

        public async Task DeleteAsync(int id)
        {
            var supplier = await _context.Suppliers.FindAsync(id);
            if (supplier != null)
            {
                _context.Suppliers.Remove(supplier);
                await _context.SaveChangesAsync();
            }
        }
    }
}

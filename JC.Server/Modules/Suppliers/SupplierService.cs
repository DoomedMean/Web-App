using JC.Server.Models;
using JC.Server.Services;

namespace JC.Server.Modules.Suppliers
{
    public class SupplierService : ISupplierService
    {
        private readonly ISupplierRepository _repo;
        private readonly ICurrentUserService _currentUser;

        public SupplierService(ISupplierRepository repo, ICurrentUserService currentUser)
        {
            _repo = repo;
            _currentUser = currentUser;
        }

        public async Task<IEnumerable<SupplierDto>> GetAllAsync()
        {
            var suppliers = await _repo.GetAllAsync();
            return suppliers.Select(MapToDto);
        }

        public async Task<SupplierDto?> GetByIdAsync(int id)
        {
            var supplier = await _repo.GetByIdAsync(id);
            if (supplier == null) return null;
            return MapToDto(supplier);
        }

        public async Task<SupplierDto> CreateAsync(CreateSupplierDto dto)
        {
            var supplierCode = dto.SupplierCode.Trim().ToUpperInvariant();
            var supplierName = dto.SupplierName.Trim();
            
            // Check if supplier code already exists
            if (await _repo.ExistsByCodeAsync(supplierCode))
            {
                throw new InvalidOperationException($"Supplier with code '{supplierCode}' already exists");
            }

            // Check if supplier name already exists
            if (await _repo.ExistsByNameAsync(supplierName))
            {
                throw new InvalidOperationException($"Supplier with name '{supplierName}' already exists");
            }

            var now = DateTime.UtcNow;
            var supplier = new Supplier
            {
                SupplierCode = supplierCode,
                SupplierName = supplierName,
                Description = dto.Description?.Trim(),
                isActive = dto.IsActive,
                CreatedAt = now,
                CreatedBy = _currentUser.GetCurrentUserName(),
                UpdatedAt = now,
                UpdatedBy = _currentUser.GetCurrentUserName(),
            };

            await _repo.AddAsync(supplier);

            return MapToDto(supplier);
        }

        public async Task UpdateAsync(int id, UpdateSupplierDto dto)
        {
            var supplier = await _repo.GetByIdAsync(id);
            if (supplier == null) throw new KeyNotFoundException("Supplier not found");

            // Check if the new supplier code already exists (excluding current supplier)
            if (dto.SupplierCode != null)
            {
                var newSupplierCode = dto.SupplierCode.Trim().ToUpperInvariant();
                if (newSupplierCode != supplier.SupplierCode && await _repo.ExistsByCodeAsync(newSupplierCode, id))
                {
                    throw new InvalidOperationException($"Supplier with code '{newSupplierCode}' already exists");
                }
                supplier.SupplierCode = newSupplierCode;
            }

            // Check if the new supplier name already exists (excluding current supplier)
            if (dto.SupplierName != null)
            {
                var newSupplierName = dto.SupplierName.Trim();
                if (newSupplierName != supplier.SupplierName && await _repo.ExistsByNameAsync(newSupplierName, id))
                {
                    throw new InvalidOperationException($"Supplier with name '{newSupplierName}' already exists");
                }
                supplier.SupplierName = newSupplierName;
            }

            supplier.Description = dto.Description?.Trim() ?? supplier.Description;
            supplier.isActive = dto.IsActive ?? supplier.isActive;
            supplier.UpdatedAt = DateTime.UtcNow;
            supplier.UpdatedBy = _currentUser.GetCurrentUserName();

            await _repo.UpdateAsync(supplier);
        }

        public async Task DeleteAsync(int id)
        {
            var supplier = await _repo.GetByIdAsync(id);
            if (supplier == null) throw new KeyNotFoundException("Supplier not found");

            await _repo.DeleteAsync(id);
        }

        private static SupplierDto MapToDto(Supplier s)
        {
            return new SupplierDto
            {
                SupplierID = s.SupplierID,
                SupplierCode = s.SupplierCode,
                SupplierName = s.SupplierName,
                Description = s.Description,
                isActive = s.isActive,
                CreatedAt = s.CreatedAt,
                CreatedBy = s.CreatedBy,
                UpdatedAt = s.UpdatedAt,
                UpdatedBy = s.UpdatedBy
            };
        }        
    }
}

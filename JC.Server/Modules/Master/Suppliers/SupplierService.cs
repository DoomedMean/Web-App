using JC.Server.Models;
using JC.Server.Services;
using System.ComponentModel.DataAnnotations;

namespace JC.Server.Modules.Master.Suppliers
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

        public async Task<IEnumerable<SupplierDto>> GetAllAsync(bool isMasterPage = false)
        {
            var suppliers = await _repo.GetAllAsync(isMasterPage);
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
            var supplierCode = dto.SupplierCode?.Trim().ToUpperInvariant();
            var supplierName = dto.SupplierName?.Trim() ?? string.Empty;

            if (string.IsNullOrWhiteSpace(supplierCode))
                throw new ValidationException("Supplier Code cannot be empty.");

            // Check if supplier code already exists
            if (await _repo.ExistsByCodeAsync(supplierCode))
            {
                throw new InvalidOperationException($"Supplier with code '{supplierCode}' already exists");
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

                if (string.IsNullOrWhiteSpace(newSupplierCode))
                    throw new ValidationException("Supplier Code cannot be empty.");

                if (newSupplierCode != supplier.SupplierCode && await _repo.ExistsByCodeAsync(newSupplierCode, id))
                {
                    throw new InvalidOperationException($"Supplier with code '{newSupplierCode}' already exists");
                }
                supplier.SupplierCode = newSupplierCode;
            }

            supplier.SupplierName = dto.SupplierName?.Trim() ?? string.Empty;
            supplier.Description = dto.Description?.Trim() ?? supplier.Description;
            supplier.isActive = dto.IsActive ?? supplier.isActive;
            supplier.UpdatedAt = DateTime.UtcNow;
            supplier.UpdatedBy = _currentUser.GetCurrentUserName();

            await _repo.UpdateAsync(supplier);
        }

        public async Task DeleteAsync(int id)
        {
            var entity = await _repo.GetByIdAsync(id);
            if (entity == null) throw new KeyNotFoundException("Supplier not found");

            await _repo.DeleteAsync(entity);
        }

        public async Task ToggleStatusAsync(int id)
        {
            var entity = await _repo.GetByIdAsync(id);
            if (entity == null)
                throw new KeyNotFoundException("Supplier not found");

            entity.isActive = !entity.isActive;

            await _repo.ToggleStatusAsync(entity);
        }

        private static SupplierDto MapToDto(Supplier s)
        {
            return new SupplierDto
            {
                SupplierID = s.SupplierID,
                SupplierCode = s.SupplierCode,
                SupplierName = s.SupplierName,
                Description = s.Description,
                isActive = s.isActive
            };
        }        
    }
}

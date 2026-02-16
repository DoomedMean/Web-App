namespace JC.Server.Modules.Suppliers
{
    public interface ISupplierService
    {
        Task<IEnumerable<SupplierDto>> GetAllAsync(bool isMasterPage = false);
        Task<SupplierDto?> GetByIdAsync(int id);
        Task<SupplierDto> CreateAsync(CreateSupplierDto dto);
        Task UpdateAsync(int id, UpdateSupplierDto dto);
        Task DeleteAsync(int id);
    }
}

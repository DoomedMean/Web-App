using JC.Server.Data;

namespace JC.Server.Modules.Suppliers
{
    public interface ISupplierService :IGenericMasterService<SupplierDto, CreateSupplierDto, UpdateSupplierDto>
    {
        Task ToggleStatusAsync(int id);
    }
}

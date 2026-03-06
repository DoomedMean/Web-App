using JC.Server.Shared.Interfaces;

namespace JC.Server.Modules.Master.Suppliers
{
    public interface ISupplierService :IGenericMasterService<SupplierDto, CreateSupplierDto, UpdateSupplierDto>
    {
        Task ToggleStatusAsync(int id);
    }
}

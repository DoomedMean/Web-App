using JC.Server.Data;

namespace JC.Server.Modules.PurchaseOrderTypes
{
    public interface IPurchaseOrderTypeService : IGenericMasterService<PurchaseOrderTypeDto, CreatePurchaseOrderTypeDto, UpdatePurchaseOrderTypeDto>
    {
        Task ToggleStatusAsync(int id);
    }
}

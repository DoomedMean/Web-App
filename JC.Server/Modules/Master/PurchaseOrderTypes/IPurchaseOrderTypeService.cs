using JC.Server.Shared.Interfaces;

namespace JC.Server.Modules.Master.PurchaseOrderTypes
{
    public interface IPurchaseOrderTypeService : IGenericMasterService<PurchaseOrderTypeDto, CreatePurchaseOrderTypeDto, UpdatePurchaseOrderTypeDto>
    {
        Task ToggleStatusAsync(int id);
    }
}

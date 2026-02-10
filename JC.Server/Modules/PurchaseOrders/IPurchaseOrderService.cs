namespace JC.Server.Modules.PurchaseOrders
{
    public interface IPurchaseOrderService
    {
        Task<IEnumerable<PurchaseOrderDto>> GetAllAsync();
        Task<PurchaseOrderDto?> GetByIdAsync(int id);
        Task<PurchaseOrderDto> CreateAsync(CreatePurchaseOrderDto dto);
        Task UpdateAsync(int id, UpdatePurchaseOrderDto dto);
        Task DeleteAsync(int id);
    }
}

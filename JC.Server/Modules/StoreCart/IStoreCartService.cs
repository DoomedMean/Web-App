namespace JC.Server.Modules.StoreCarts
{
    public interface IStoreCartService
    {
        Task<StoreCartSummaryDto?> GetCartItemByIdAsync(string StoreCustomerID);
        Task<StoreCartSummaryDto> AddUpdateItemAsync(AddItemStoreCartDto dto);
        Task DeleteItemCartAsync(DeleteItemStoreCartDto dto);
    }
}

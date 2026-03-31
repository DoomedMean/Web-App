namespace JC.Server.Modules.StoreCarts
{
    public class StoreCartSummaryDto
    {
        public List<StoreCartDto>? CartItem { get; set; }
        public decimal? TotalPrice { get; set; }
        public decimal? TotalDiscount { get; set; }
        public decimal? FinalPrice { get; set; }
    }

    public class StoreCartDto
    {
        public string? ProductCode { get; set; }
        public string? ProductName { get; set; }
        public string? UomCode { get; set; }
        public string? UomName { get; set; }
        public int Quantity { get; set; }
        public decimal PricePerUom { get; set; }
        public decimal TotalPriceItem { get; set; }
        public string? ProductImageUrl { get; set; }
    }

    public class AddItemStoreCartDto
    {
        public string StoreCustomerAccountID { get; set; } = null!;
        public string ProductCode { get; set; } = null!;
        public string UomCode { get; set; } = null!;
        public int Quantity { get; set; }
        public decimal PricePerUom { get; set; }
    }

    public class DeleteItemStoreCartDto
    {
        public string StoreCustomerAccountID { get; set; } = null!;
        public string ProductCode { get; set; } = null!;
    }
}

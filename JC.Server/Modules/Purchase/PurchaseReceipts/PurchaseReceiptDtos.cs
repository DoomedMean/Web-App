namespace JC.Server.Modules.Purchase.PurchaseReceipts
{
    public class PurchaseReceiptDto
    {
        public int PurchaseReceiptID { get; set; }
        public string PurchaseReceiptNo { get; set; } = null!;
        public int PurchaseOrderID { get; set; }
        public string PurchaseOrderNo { get; set; } = null!;
        public int LocationID { get; set; }
        public string LocationCode { get; set; } = null!;
        public string LocationName { get; set; } = null!;
        public string? DeliveryOrderNo { get; set; }
        public int SupplierID { get; set; }
        public string SupplierCode { get; set; } = null!;
        public string SupplierName { get; set; } = null!;
        public DateTime ReceiptDate { get; set; }
        public decimal TotalAmount { get; set; }
        public string Status { get; set; } = null!;
        public List<PurchaseReceiptDetailDto> Details { get; set; } = new List<PurchaseReceiptDetailDto>();
    }

    public class PurchaseReceiptDetailDto
    {
        public int PurchaseReceiptDetailID { get; set; }
        public int PurchaseReceiptID { get; set; }
        public int ProductID { get; set; }
        public string ProductCode { get; set; } = null!;
        public string ProductName { get; set; } = null!;
        public int UomReceiptID { get; set; }
        public string UomReceiptCode { get; set; } = null!;
        public string UomReceiptName { get; set; } = null!;
        public int QtyReceipt { get; set; }
        public int QtyRejected { get; set; }
        public decimal PricePerUom { get; set; }
        public decimal SubTotal { get; set; }
        public int QtyReturned { get; set; }
    }

    public class CreatePurchaseReceiptDto
    {
        public int PurchaseOrderID { get; set; }
        public int SupplierID { get; set; }
        public int LocationID { get; set; }
        public DateTime ReceiptDate { get; set; }
        public string? DeliveryOrderNo { get; set; }
        public string Status { get; set; } = "Draft";
        public List<CreatePurchaseReceiptDetailDto> Details { get; set; } = new List<CreatePurchaseReceiptDetailDto>();
    }

    public class CreatePurchaseReceiptDetailDto
    {
        public int ProductID { get; set; }
        public int UomReceiptID { get; set; }
        public int QtyReceipt { get; set; }
        public int QtyRejected { get; set; }
        public decimal PricePerUoM { get; set; }
    }

    public class PurchaseReceiptFilterRequest
    {
        public int Page { get; set; } = 1;
        public int PageSize { get; set; } = 10;

        public string? SearchTerm { get; set; }

        public int? SupplierID { get; set; }

        public string? Status { get; set; }

        public DateTime? ReceiptDateFrom { get; set; }
        public DateTime? ReceiptDateTo { get; set; }
    }

    public class UpdatePurchaseReceiptDto
    {
        public int SupplierID { get; set; }
        public DateTime ReceiptDate { get; set; }
        public string Status { get; set; } = null!;
        public List<UpdatePurchaseReceiptDetailDto> Details { get; set; } = new List<UpdatePurchaseReceiptDetailDto>();
    }

    public class UpdatePurchaseReceiptDetailDto
    {
        public int? PurchaseReceiptDetailID { get; set; }
        public int ProductID { get; set; }
        public int UomReceiptID { get; set; }
        public int QtyOrderedBase { get; set; }
        public decimal PricePerUoM { get; set; }
    }
}

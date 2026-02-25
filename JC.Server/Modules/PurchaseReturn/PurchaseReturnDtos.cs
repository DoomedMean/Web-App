namespace JC.Server.Modules.PurchaseReturns
{
    public class PurchaseReturnDto
    {
        public int PurchaseReturnID { get; set; }
        public string PurchaseReturnNo { get; set; } = null!;
        public int PurchaseReceiptID { get; set; }
        public string PurchaseReceiptNo { get; set; } = null!;
        public int LocationID { get; set; }
        public string LocationCode { get; set; } = null!;
        public string LocationName { get; set; } = null!;
        public int SupplierID { get; set; }
        public string SupplierCode { get; set; } = null!;
        public string SupplierName { get; set; } = null!;
        public int ReasonID { get; set; }
        public string ReasonCode { get; set; } = null!;
        public string ReasonName { get; set; } = null!;
        public string? Description { get; set; }
        public DateTime ReturnDate { get; set; }
        public decimal TotalAmount { get; set; }
        public string Status { get; set; } = null!;
        public List<PurchaseReturnDetailDto> Details { get; set; } = new List<PurchaseReturnDetailDto>();
    }

    public class PurchaseReturnDetailDto
    {
        public int PurchaseReturnDetailID { get; set; }
        public int PurchaseReturnID { get; set; }
        public int ProductID { get; set; }
        public string ProductCode { get; set; } = null!;
        public string ProductName { get; set; } = null!;
        public int UomReturnID { get; set; }
        public string UomReturnCode { get; set; } = null!;
        public string UomReturnName { get; set; } = null!;
        public int QtyReturn { get; set; }
        public decimal PricePerUoM { get; set; }
        public decimal SubTotal { get; set; }
    }

    public class CreatePurchaseReturnDto
    {
        public int PurchaseReceiptID { get; set; }
        public int SupplierID { get; set; }
        public int LocationID { get; set; }
        public int ReasonID { get; set; }
        public DateTime ReturnDate { get; set; }
        public string Status { get; set; } = "Draft";
        public List<CreatePurchaseReturnDetailDto> Details { get; set; } = new List<CreatePurchaseReturnDetailDto>();
    }

    public class CreatePurchaseReturnDetailDto
    {
        public int ProductID { get; set; }
        public int UomReturnID { get; set; }
        public int QtyReturn { get; set; }
        public decimal PricePerUoM { get; set; }
    }

    public class PurchaseReturnFilterRequest
    {
        public int Page { get; set; } = 1;
        public int PageSize { get; set; } = 10;

        public string? SearchTerm { get; set; }

        public int? SupplierID { get; set; }

        public string? Status { get; set; }

        public DateTime? ReturnDateFrom { get; set; }
        public DateTime? ReturnDateTo { get; set; }
    }

    public class UpdatePurchaseReturnDto
    {
        public int SupplierID { get; set; }
        public int ReasonID { get; set; }
        public DateTime ReturnDate { get; set; }
        public string Status { get; set; } = null!;
        public List<UpdatePurchaseReturnDetailDto> Details { get; set; } = new List<UpdatePurchaseReturnDetailDto   >();
    }

    public class UpdatePurchaseReturnDetailDto
    {
        public int? PurchaseReturnDetailID { get; set; }
        public int ProductID { get; set; }
        public int UomReturnID { get; set; }
        public int QtyReturn { get; set; }
        public decimal PricePerUoM { get; set; }
    }
}

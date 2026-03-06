namespace JC.Server.Modules.Purchase.PurchaseOrders
{
    public class PurchaseOrderDto
    {
        public int PurchaseOrderID { get; set; }
        public string PurchaseOrderNo { get; set; } = null!;
        public int SupplierID { get; set; }
        public string SupplierName { get; set; } = null!;
        public int PurchaseOrderTypeID { get; set; }
        public string PurchaseOrderTypeName { get; set; } = null!;
        public DateTime OrderDate { get; set; }
        public decimal TotalAmount { get; set; }
        public string Status { get; set; } = null!;
        public List<PurchaseOrderDetailDto> Details { get; set; } = new List<PurchaseOrderDetailDto>();
    }

    public class PurchaseOrderDetailDto
    {
        public int PurchaseOrderDetailID { get; set; }
        public int PurchaseOrderID { get; set; }
        public int ProductID { get; set; }
        public string ProductName { get; set; } = null!;
        public int UomOrderID { get; set; }
        public string UomOrderName { get; set; } = null!;
        public int QtyOrdered { get; set; }
        public decimal PricePerUom { get; set; }
        public int QtyReceipt { get; set; }
        public decimal SubTotal { get; set; }
    }

    public class CreatePurchaseOrderDto
    {
        public int SupplierID { get; set; }
        public int PurchaseOrderTypeID { get; set; }
        public DateTime OrderDate { get; set; }
        public string Status { get; set; } = "Draft";
        public List<CreatePurchaseOrderDetailDto> Details { get; set; } = new List<CreatePurchaseOrderDetailDto>();
    }

    public class CreatePurchaseOrderDetailDto
    {
        public int ProductID { get; set; }
        public int UomID { get; set; }
        public int QtyOrdered { get; set; }
        public decimal PricePerUom { get; set; }
    }

    public class PurchaseOrderFilterRequest
    {
        public int Page { get; set; } = 1;
        public int PageSize { get; set; } = 10;

        public string? SearchTerm { get; set; }

        public int? POTypeID { get; set; }
        public int? SupplierID { get; set; }

        public string? Status { get; set; }

        public DateTime? OrderDateFrom { get; set; }
        public DateTime? OrderDateTo { get; set; }
    }

    public class UpdatePurchaseOrderDto
    {
        public int SupplierID { get; set; }
        public int PurchaseOrderTypeID { get; set; }
        public DateTime OrderDate { get; set; }
        public string Status { get; set; } = null!;
        public List<UpdatePurchaseOrderDetailDto> Details { get; set; } = new List<UpdatePurchaseOrderDetailDto>();
    }

    public class UpdatePurchaseOrderDetailDto
    {
        public int? PurchaseOrderDetailID { get; set; }
        public int ProductID { get; set; }
        public int UomID { get; set; }
        public int QtyOrderedBase { get; set; }
        public decimal PricePerUom { get; set; }
    }

    public class ExcelTemplateDto
    {
        public int ProductID { get; set; }
        public string ProductCode { get; set; } = string.Empty;
        public string ProductName { get; set; } = string.Empty;
        public int UomID { get; set; }
        public string UomCode { get; set; } = string.Empty;
        public string UomName { get; set; } = string.Empty;
        public decimal PurchasePrice { get; set; }
        public decimal SellingPrice { get; set; }
    }
}

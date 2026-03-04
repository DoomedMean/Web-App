namespace JC.Server.Modules.SalesReturns
{
    public class SalesReturnDto
    {
        public int SalesReturnID { get; set; }
        public string SalesReturnNo { get; set; } = null!;
        public int? SalesDeliveryID { get; set; }
        public string? SalesDeliveryNo { get; set; }
        public int LocationID { get; set; }
        public string LocationCode { get; set; } = null!;
        public string LocationName { get; set; } = null!;
        public int CustomerID { get; set; }
        public string CustomerCode { get; set; } = null!;
        public string CustomerName { get; set; } = null!;
        public string? Description { get; set; }
        public DateTime ReturnDate { get; set; }
        public decimal TotalAmount { get; set; }
        public string Status { get; set; } = null!;
        public List<SalesReturnDetailDto> Details { get; set; } = new List<SalesReturnDetailDto>();
        public decimal? TaxAmount { get; set; }
        public decimal? TaxAmountInPercent { get; set; }
        public decimal? ShippingCost { get; set; }
        public decimal? OtherCost { get; set; }
    }

    public class SalesReturnDetailDto
    {
        public int SalesReturnDetailID { get; set; }
        public int SalesReturnID { get; set; }
        public int ProductID { get; set; }
        public string ProductCode { get; set; } = null!;
        public string ProductName { get; set; } = null!;
        public int UomReturnID { get; set; }
        public string UomReturnCode { get; set; } = null!;
        public string UomReturnName { get; set; } = null!;
        public int QtyReturn { get; set; }
        public decimal PricePerUoM { get; set; }
        public decimal SubTotal { get; set; }
        public int ReasonID { get; set; }
        public string ReasonCode { get; set; } = null!;
        public string ReasonName { get; set; } = null!;
        public int ReturnTypeID { get; set; }
        public string ReturnTypeCode { get; set; } = null!;
        public string ReturnTypeName { get; set; } = null!;
    }

    public class CreateSalesReturnDto
    {
        public int? SalesDeliveryID { get; set; }
        public int CustomerID { get; set; }
        public int LocationID { get; set; }
        public DateTime ReturnDate { get; set; }
        public string Status { get; set; } = "Draft";
        public List<CreateSalesReturnDetailDto> Details { get; set; } = new List<CreateSalesReturnDetailDto>();
        public decimal? TaxAmount { get; set; }
        public decimal? TaxAmountInPercent { get; set; }
        public decimal? ShippingCost { get; set; }
        public decimal? OtherCost { get; set; }
    }

    public class CreateSalesReturnDetailDto
    {
        public int ProductID { get; set; }
        public int UomReturnID { get; set; }
        public int QtyReturn { get; set; }
        public decimal PricePerUoM { get; set; }
        public int ReturnTypeID { get; set; }
        public int ReasonID { get; set; }
    }

    public class SalesReturnFilterRequest
    {
        public int Page { get; set; } = 1;
        public int PageSize { get; set; } = 10;

        public string? SearchTerm { get; set; }

        public int? CustomerID { get; set; }

        public string? Status { get; set; }

        public DateTime? ReturnDateFrom { get; set; }
        public DateTime? ReturnDateTo { get; set; }
    }

    public class UpdateSalesReturnDto
    {
        public int CustomerID { get; set; }
        public int ReasonID { get; set; }
        public DateTime ReturnDate { get; set; }
        public string Status { get; set; } = null!;
        public List<UpdateSalesReturnDetailDto> Details { get; set; } = new List<UpdateSalesReturnDetailDto>();
        public decimal? TaxAmount { get; set; }
        public decimal? TaxAmountInPercent { get; set; }
        public decimal? ShippingCost { get; set; }
        public decimal? OtherCost { get; set; }
    }

    public class UpdateSalesReturnDetailDto
    {
        public int? SalesReturnDetailID { get; set; }
        public int ProductID { get; set; }
        public int UomReturnID { get; set; }
        public int QtyReturn { get; set; }
        public decimal PricePerUoM { get; set; }
        public int ReasonID { get; set; }
        public int ReturnTypeID { get; set; }
    }
}

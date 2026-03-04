namespace JC.Server.Modules.SalesDeliveries
{
    public class SalesDeliveryDto
    {
        public int SalesDeliveryID { get; set; }
        public string SalesDeliveryNo { get; set; } = null!;
        public int? SalesOrderID { get; set; }
        public string? SalesOrderNo { get; set; }
        public int LocationID { get; set; }
        public string LocationCode { get; set; } = null!;
        public string LocationName { get; set; } = null!;
        public int CustomerID { get; set; }
        public string CustomerCode { get; set; } = null!;
        public string CustomerName { get; set; } = null!;
        public DateTime DeliveryDate { get; set; }
        public decimal TotalAmount { get; set; }
        public string Status { get; set; } = null!;
        public List<SalesDeliveryDetailDto> Details { get; set; } = new List<SalesDeliveryDetailDto>();
    }

    public class SalesDeliveryDetailDto
    {
        public int SalesDeliveryDetailID { get; set; }
        public int SalesDeliveryID { get; set; }
        public int ProductID { get; set; }
        public string ProductCode { get; set; } = null!;
        public string ProductName { get; set; } = null!;
        public int UomID { get; set; }
        public string UomCode { get; set; } = null!;
        public string UomName { get; set; } = null!;
        public int Qty { get; set; }
        public decimal PricePerUom { get; set; }
    }

    public class CreateSalesDeliveryDto
    {
        public int? SalesOrderID { get; set; }
        public int CustomerID { get; set; }
        public int LocationID { get; set; }
        public DateTime DeliveryDate { get; set; }
        public string Status { get; set; } = "Draft";
        public List<CreateSalesDeliveryDetailDto> Details { get; set; } = new List<CreateSalesDeliveryDetailDto>();
    }

    public class CreateSalesDeliveryDetailDto
    {
        public int ProductID { get; set; }
        public int UomID { get; set; }
        public int Qty { get; set; }
        public decimal PricePerUoM { get; set; }
    }

    public class SalesDeliveryFilterRequest
    {
        public int Page { get; set; } = 1;
        public int PageSize { get; set; } = 10;

        public string? SearchTerm { get; set; }
        public int? LocationID { get; set; }
        public int? CustomerID { get; set; }

        public string? Status { get; set; }

        public DateTime? DeliveryDateFrom { get; set; }
        public DateTime? DeliveryDateTo { get; set; }
    }

    public class UpdateSalesDeliveryDto
    {
        public int CustomerID { get; set; }
        public int LocationID { get; set; }
        public DateTime DeliveryDate { get; set; }
        public string Status { get; set; } = null!;
        public List<UpdateSalesDeliveryDetailDto> Details { get; set; } = new List<UpdateSalesDeliveryDetailDto>();
    }

    public class UpdateSalesDeliveryDetailDto
    {
        public int? SalesDeliveryDetailID { get; set; }
        public int ProductID { get; set; }
        public int UomID { get; set; }
        public int Qty { get; set; }
        public decimal PricePerUoM { get; set; }
    }
}

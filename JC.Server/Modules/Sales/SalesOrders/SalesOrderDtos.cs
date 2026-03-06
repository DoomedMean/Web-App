namespace JC.Server.Modules.Sales.SalesOrders
{
    public class SalesOrderDto
    {
        public int? SalesOrderID { get; set; }
        public string? SalesOrderNo { get; set; }
        public int LocationID { get; set; }
        public string LocationCode { get; set; } = null!;
        public string LocationName { get; set; } = null!;
        public int CustomerID { get; set; }
        public string CustomerCode { get; set; } = null!;
        public string CustomerName { get; set; } = null!;
        public DateTime OrderDate { get; set; }
        public decimal TotalAmount { get; set; }
        public string Status { get; set; } = null!;
        public List<SalesOrderDetailDto> Details { get; set; } = new List<SalesOrderDetailDto>();
    }

    public class SalesOrderDetailDto
    {
        public int SalesOrderDetailID { get; set; }
        public int SalesOrderID { get; set; }
        public int ProductID { get; set; }
        public string ProductCode { get; set; } = null!;
        public string ProductName { get; set; } = null!;
        public int UomID { get; set; }
        public string UomCode { get; set; } = null!;
        public string UomName { get; set; } = null!;
        public int QtyOrder { get; set; }
        public int QtyDelivered { get; set; }
        public decimal PricePerUom { get; set; }
    }

    public class CreateSalesOrderDto
    {
        public int CustomerID { get; set; }
        public int LocationID { get; set; }
        public DateTime OrderDate { get; set; }
        public string Status { get; set; } = "Draft";
        public List<CreateSalesOrderDetailDto> Details { get; set; } = new List<CreateSalesOrderDetailDto>();
    }

    public class CreateSalesOrderDetailDto
    {
        public int ProductID { get; set; }
        public int UomID { get; set; }
        public int Qty { get; set; }
        public decimal PricePerUoM { get; set; }
    }

    public class SalesOrderFilterRequest
    {
        public int Page { get; set; } = 1;
        public int PageSize { get; set; } = 10;

        public string? SearchTerm { get; set; }

        public int CustomerID { get; set; }

        public string? Status { get; set; }

        public DateTime? OrderDateFrom { get; set; }
        public DateTime? OrderDateTo { get; set; }
    }

    public class UpdateSalesOrderDto
    {
        public int CustomerID { get; set; }
        public int LocationID { get; set; }
        public DateTime OrderDate { get; set; }
        public string Status { get; set; } = null!;
        public List<UpdateSalesOrderDetailDto> Details { get; set; } = new List<UpdateSalesOrderDetailDto>();
    }

    public class UpdateSalesOrderDetailDto
    {
        public int? SalesOrderDetailID { get; set; }
        public int ProductID { get; set; }
        public int UomID { get; set; }
        public int Qty { get; set; }
        public decimal PricePerUoM { get; set; }
    }
}

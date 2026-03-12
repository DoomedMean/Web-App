namespace JC.Server.Modules.Stock.StockMovements
{
    public class StockMovementDto
    {
        public int MovementID { get; set; }
        public int LocationID { get; set; }
        public string LocationCode { get; set; } = null!;
        public string LocationName { get; set; } = null!;
        public int ProductID { get; set; }
        public string ProductCode { get; set; } = null!;
        public string ProductName { get; set; } = null!;
        public int TransactionTypeID { get; set; }
        public string TransactionTypeName { get; set; } = null!;
        public string TransactionNo { get; set; } = null!;
        public int Qty { get; set; }
        public DateTime MovementDate { get; set; }
        public string CreatedBy { get; set; } = null!;
    }

    public class StockMovementFilterRequest
    {
        public int Page { get; set; } = 1;
        public int PageSize { get; set; } = 10;
        public string? SearchTerm { get; set; }
        public int? LocationID { get; set; }
        public int? ProductID { get; set; }
        public int? TransactionTypeID { get; set; }
        public DateTime? DateFrom { get; set; }
        public DateTime? DateTo { get; set; }
    }
}

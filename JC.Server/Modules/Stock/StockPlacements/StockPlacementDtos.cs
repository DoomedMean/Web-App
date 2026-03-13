namespace JC.Server.Modules.Stock.StockPlacements
{
    public class StockPlacementDto
    {
        public int BinID { get; set; }
        public string BinCode { get; set; } = null!;
        public string BinName { get; set; } = null!;
        public int LocationID { get; set; }
        public string LocationCode { get; set; } = null!;
        public string LocationName { get; set; } = null!;
        public int ProductID { get; set; }
        public string ProductCode { get; set; } = null!;
        public string ProductName { get; set; } = null!;
        public int QtyBase { get; set; }
    }

    public class StockPlacementFilterRequest
    {
        public int Page { get; set; } = 1;
        public int PageSize { get; set; } = 10;

        public string? SearchTerm { get; set; }
        public int BinID { get; set; }
        public int LocationID { get; set; } = 1;
    }
}

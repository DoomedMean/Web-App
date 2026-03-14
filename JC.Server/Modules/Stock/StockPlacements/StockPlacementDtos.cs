namespace JC.Server.Modules.Stock.StockPlacements
{
    public class StockPlacementDto
    {
        public int BinID { get; set; }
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

    public class CreateStockPlacementDto
    {
        public int BinID { get; set; }
        public int LocationID { get; set; }
        public int ProductID { get; set; }
        public int QtyBase { get; set; }
    }

    public class UpdateStockPlacementDto
    {
        public int BinID { get; set; }
        public int LocationID { get; set; }
        public int ProductID { get; set; }
        public int QtyBase { get; set; }
    }

    public class StockPlacementCreateResponse
    {
        public bool Success { get; set; }
        public string Message { get; set; } = string.Empty;
        public StockPlacementDto? Data { get; set; }
    }

    public class StockInfoDto
    {
        public int LocationID { get; set; }
        public int ProductID { get; set; }
        public int TotalStock { get; set; }
        public int StockInBins { get; set; }
        public int Available { get; set; }
        public int CurrentBinStock { get; set; }
    }
}

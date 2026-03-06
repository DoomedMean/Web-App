namespace JC.Server.Modules.Stock.StockInformation
{
    public class StockInformationDto
    {
        public int LocationID { get; set; }
        public string LocationCode { get; set; } = null!;
        public string LocationName { get; set; } = null!;
        public int ProductID { get; set; }
        public string ProductCode { get; set; } = null!;
        public string ProductName { get; set; } = null!;
        public int Stock { get; set; }
        public string BaseUoM { get; set; } = null!;
    }

    public class StockInformationFilterRequest
    {
        public int Page { get; set; } = 1;
        public int PageSize { get; set; } = 10;

        public string? SearchTerm { get; set; }

        public int LocationID { get; set; } = 1;
    }
}

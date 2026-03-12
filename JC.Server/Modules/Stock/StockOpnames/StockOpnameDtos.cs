using JC.Server.Shared.Classes;

namespace JC.Server.Modules.Stock.StockOpnames
{
    public class StockOpnameDto
    {
        public int StockOpnameID { get; set; }
        public string StockOpnameNo { get; set; } = null!;
        public int LocationID { get; set; }
        public string LocationCode { get; set; } = null!;
        public string LocationName { get; set; } = null!;
        public string? Description { get; set; }
        public string Status { get; set; } = AppEnum.StatusDocument.Approve.ToString();
        public DateTime CreatedAt { get; set; }
        public List<StockOpnameDetailDto> Details { get; set; } = new List<StockOpnameDetailDto>();
    }

    public class StockOpnameDetailDto
    {
        public int StockOpnameDetailID { get; set; }
        public int StockOpnameID { get; set; }
        public int ProductID { get; set; }
        public string ProductCode { get; set; } = null!;
        public string ProductName { get; set; } = null!;
        public int QtyBase { get; set; }
    }

    public class CreateStockOpnameDto
    {
        public int LocationID { get; set; }
        public string? Description { get; set; }
        public List<CreateStockOpnameDetailDto> Details { get; set; } = new List<CreateStockOpnameDetailDto>();
    }

    public class CreateStockOpnameDetailDto
    {
        public int ProductID { get; set; }
        public int QtyBase { get; set; }
    }

    public class StockOpnameFilterRequest
    {
        public int Page { get; set; } = 1;
        public int PageSize { get; set; } = 10;

        public string? SearchTerm { get; set; }

        public int? LocationID { get; set; }

        public DateTime? dateFrom { get; set; }
        public DateTime? dateTo { get; set; }
    }
}

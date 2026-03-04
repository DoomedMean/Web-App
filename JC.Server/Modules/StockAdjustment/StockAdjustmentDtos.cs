namespace JC.Server.Modules.StockAdjustments
{
    public class StockAdjustmentDto
    {
        public int StockAdjustmentID { get; set; }
        public string StockAdjustmentNo { get; set; } = null!;
        public int LocationID { get; set; }
        public string LocationCode { get; set; } = null!;
        public string LocationName { get; set; } = null!;
        public int ReasonID { get; set; }
        public string ReasonCode { get; set; } = null!;
        public string ReasonName { get; set; } = null!;
        public string? Description { get; set; }
        public DateTime CreatedAt { get; set; }
        public List<StockAdjustmentDetailDto> Details { get; set; } = new List<StockAdjustmentDetailDto>();
    }

    public class StockAdjustmentDetailDto
    {
        public int StockAdjustmentDetailID { get; set; }
        public int StockAdjustmentID { get; set; }
        public int ProductID { get; set; }
        public string ProductCode { get; set; } = null!;
        public string ProductName { get; set; } = null!;
        public int QtyBase { get; set; }
    }

    public class CreateStockAdjustmentDto
    {
        public int LocationID { get; set; }
        public int ReasonID { get; set; }
        public string? Description { get; set; }
        public List<CreateStockAdjustmentDetailDto> Details { get; set; } = new List<CreateStockAdjustmentDetailDto>();
    }

    public class CreateStockAdjustmentDetailDto
    {
        public int ProductID { get; set; }
        public int QtyBase { get; set; }
        public string AdjustmentType { get; set; } = "INCREASE";
    }

    public class StockAdjustmentFilterRequest
    {
        public int Page { get; set; } = 1;
        public int PageSize { get; set; } = 10;

        public string? SearchTerm { get; set; }

        public int? LocationID { get; set; }

        public DateTime? AdjustmentDateFrom { get; set; }
        public DateTime? AdjustmentDateTo { get; set; }
    }

    public class UpdateStockAdjustmentDto
    {
        public int StockAdjustnmeID { get; set; }
        public int LocationID { get; set; }
        public int ReasonID { get; set; }
        public string? Description { get; set; }
        public List<UpdateStockAdjustmentDetailDto> Details { get; set; } = new List<UpdateStockAdjustmentDetailDto>();
    }

    public class UpdateStockAdjustmentDetailDto
    {
        public int? StockAdjustmentDetailID { get; set; }
        public int ProductID { get; set; }
        public int QtyBase { get; set; }
    }
}

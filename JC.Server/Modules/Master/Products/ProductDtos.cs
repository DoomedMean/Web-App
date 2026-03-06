using JC.Server.Models;

namespace JC.Server.Modules.Master.Products
{
    public class ProductDto
    {
        public int ProductID { get; set; }
        public string ProductCode { get; set; } = null!;
        public string ProductName { get; set; } = null!;
        public int CategoryID { get; set; }
        public string? CategoryCode { get; set; }
        public string? CategoryName { get; set; }
        public int BaseUomID { get; set; }
        public string? BaseUomCode { get; set; }
        public string? BaseUomName { get; set; }
        public string? Description { get; set; }
        public bool IsActive { get; set; }
        public List<ProductUomDto> ProductUoMs { get; set; } = new List<ProductUomDto>();
    }

    public class CreateProductDto
    {
        public string? ProductCode { get; set; }
        public string? ProductName { get; set; }
        public int CategoryID { get; set; }
        public int BaseUomID { get; set; }
        public string? Description { get; set; }
        public bool IsActive { get; set; } = true;

        public List<ProductUomDto> ProductUoMs { get; set; } = new List<ProductUomDto>();
    }

    public class UpdateProductDto
    {
        public string? ProductCode { get; set; }
        public string? ProductName { get; set; }
        public int CategoryID { get; set; }
        public int BaseUomID { get; set; }
        public string? Description { get; set; }
        public bool? IsActive { get; set; }

        public List<ProductUomDto> ProductUoMs { get; set; } = new List<ProductUomDto>();
    }

    public class ProductUomDto
    {
        public int UomID { get; set; }
        public string? UomCode { get; set; }
        public string? UomName { get; set; }
        public decimal ConversionFactor { get; set; }
        public decimal purchase_price { get; set; }
        public decimal selling_price { get; set; }
    }
}

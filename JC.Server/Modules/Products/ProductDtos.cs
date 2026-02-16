using JC.Server.Models;

namespace JC.Server.Modules.Products
{
    public class ProductDto
    {
        public int ProductID { get; set; }
        public string ProductCode { get; set; } = null!;
        public string ProductName { get; set; } = null!;
        public string CategoryCode { get; set; } = null!;
        public string CategoryName { get; set; } = null!;
        public string BaseUomCode { get; set; } = null!;
        public string BaseUomName { get; set; } = null!;
        public string? Description { get; set; }
        public bool IsActive { get; set; }
    }

    public class CreateProductDto
    {
        public string? ProductCode { get; set; }
        public string? ProductName { get; set; }
        public string CategoryCode { get; set; } = null!;
        public string BaseUomCode { get; set; } = null!;
        public string? Description { get; set; }
        public bool IsActive { get; set; } = true;

        public List<ProductUoM> ProductUoMs { get; set; } = new List<ProductUoM>();
    }

    public class UpdateProductDto
    {
        public string? ProductCode { get; set; }
        public string? ProductName { get; set; }
        public string CategoryCode { get; set; } = null!;
        public string BaseUomCode { get; set; } = null!;
        public string? Description { get; set; }
        public bool? IsActive { get; set; }

        public List<ProductUoM> ProductUoMs { get; set; } = new List<ProductUoM>();
    }
}

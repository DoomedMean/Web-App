using System;

namespace JC.Server.Modules.Products
{
    public class ProductDto
    {
        public int ProductID { get; set; }
        public string ProductCode { get; set; } = null!;
        public string ProductName { get; set; } = null!;
        public decimal Purchase_Price { get; set; }
        public decimal Selling_Price { get; set; }
        public string? Description { get; set; }
        public string? Barcode { get; set; }
        public bool IsActive { get; set; }
        public DateTime CreatedAt { get; set; }
        public string CreatedBy { get; set; } = null!;
        public DateTime UpdatedAt { get; set; }
        public string UpdatedBy { get; set; } = null!;
    }

    public class CreateProductDto
    {
        public string ProductCode { get; set; } = null!;
        public string ProductName { get; set; } = null!;
        public decimal Purchase_Price { get; set; }
        public decimal Selling_Price { get; set; }
        public string? Description { get; set; }
        public string? Barcode { get; set; }
        public bool IsActive { get; set; } = true;
    }

    public class UpdateProductDto
    {
        public string? ProductCode { get; set; }
        public string? ProductName { get; set; }
        public decimal? Purchase_Price { get; set; }
        public decimal? Selling_Price { get; set; }
        public string? Description { get; set; }
        public string? Barcode { get; set; }
        public bool? IsActive { get; set; }
    }
}

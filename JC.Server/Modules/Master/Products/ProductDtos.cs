using JC.Server.Models;
using Microsoft.AspNetCore.Http;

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
        public List<ProductImageDto>? ProductImages { get; set; }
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

    public class ProductImageUploadDto
    {
        public List<IFormFile>? ImagesFiles { get; set; }
        public List<int>? RemovedImageIDs { get; set; }
        public int? PrimaryImageID { get; set; }
        public int? PrimaryNewImageIndex { get; set; }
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

    public class ProductImageDto
    {
        public int ImageID { get; set; }
        public string ImageUrl { get; set; } = null!;
        public bool IsPrimary { get; set; }
    }

    // DTO for public/customer access
    public class PublicProductDto
    {
        public string ProductCode { get; set; } = null!;
        public string ProductName { get; set; } = null!;
        public string? Description { get; set; }
        public decimal MinSellingPrice { get; set; }
        public decimal MaxSellingPrice { get; set; }
        public bool HasMultipleUoms { get; set; }
        public List<ProductUomDto> UomOptions { get; set; } = new(); 
        public List<string>? ImageUrl { get; set; }
        public int Stock { get; set; }
    }
}

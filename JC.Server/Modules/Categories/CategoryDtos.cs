using System;

namespace JC.Server.Modules.Categories
{
    public class CategoryDto
    {
        public int CategoryID { get; set; }
        public string CategoryCode { get; set; } = null!;
        public string CategoryName { get; set; } = null!;
        public string? Description { get; set; }
        public bool isActive { get; set; }
        public DateTime UpdatedAt { get; set; }
        public string UpdatedBy { get; set; } = null!;
    }

    public class CreateCategoryDto
    {
        public string CategoryCode { get; set; } = null!;
        public string CategoryName { get; set; } = null!;
        public string? Description { get; set; }
        public bool isActive { get; set; } = true;
    }

    public class UpdateCategoryDto
    {
        public string CategoryCode { get; set; } = null!;
        public string CategoryName { get; set; } = null!;
        public string? Description { get; set; }
        public bool isActive { get; set; }
    }
}

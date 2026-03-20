using System;

namespace JC.Server.Modules.Master.Categories
{
    public class CategoryDto
    {
        public int CategoryID { get; set; }
        public string CategoryCode { get; set; } = null!;
        public string CategoryName { get; set; } = null!;
        public string? Description { get; set; }
        public bool isActive { get; set; }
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
        public string? CategoryName { get; set; } = null!;
        public string? Description { get; set; }
        public bool? isActive { get; set; }
    }
}

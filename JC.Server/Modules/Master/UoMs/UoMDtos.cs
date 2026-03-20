using System.ComponentModel.DataAnnotations;

namespace JC.Server.Modules.Master.UoMs
{
    public class UoMDto
    {
        public int UomID { get; set; }
        public string UomCode { get; set; } = null!;
        public string UomName { get; set; } = null!;
        public string? Description { get; set; }
        public bool IsActive { get; set; }
    }

    public class CreateUoMDto
    {
        public string UomCode { get; set; } = null!;
        public string UomName { get; set; } = null!;
        public string? Description { get; set; }
        public bool IsActive { get; set; } = true;
    }

    public class UpdateCategoryDto
    {
        public string? UomCode { get; set; }
        public string? UomName { get; set; }
        public string? Description { get; set; }
        public bool? IsActive { get; set; }
    }
}

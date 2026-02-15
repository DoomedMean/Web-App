using System.ComponentModel.DataAnnotations;

namespace JC.Server.Modules.UoMs
{
    public class UoMDto
    {
        public int UomID { get; set; }
        public string UomCode { get; set; } = null!;
        public string UomName { get; set; } = null!;
        public string? Description { get; set; }
        public bool IsActive { get; set; }
        public DateTime CreatedAt { get; set; }
        public string CreatedBy { get; set; } = null!;
        public DateTime UpdatedAt { get; set; }
        public string UpdatedBy { get; set; } = null!;
    }

    public class CreateUoMDto
    {
        public string UomCode { get; set; } = null!;
        public string UomName { get; set; } = null!;
        public string? Description { get; set; }
        public bool IsActive { get; set; } = true;
    }

    public class UpdateUoMDto
    {
        public string? UomCode { get; set; }
        public string? UomName { get; set; }
        public string? Description { get; set; }
        public bool? IsActive { get; set; }
    }
}

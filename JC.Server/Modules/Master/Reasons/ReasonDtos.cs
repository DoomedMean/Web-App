using System;

namespace JC.Server.Modules.Master.Reasons
{
    public class ReasonDto
    {
        public int ReasonID { get; set; }
        public string ReasonCode { get; set; } = null!;
        public string ReasonName { get; set; } = null!;
        public string? Description { get; set; }
        public bool isActive { get; set; }
    }

    public class CreateReasonDto
    {
        public string ReasonCode { get; set; } = null!;
        public string ReasonName { get; set; } = null!;
        public string? Description { get; set; }
        public bool IsActive { get; set; } = true;
    }

    public class UpdateReasonDto
    {
        public string ReasonCode { get; set; } = null!;
        public string ReasonName { get; set; } = null!;
        public string? Description { get; set; }
        public bool IsActive { get; set; }
    }
}

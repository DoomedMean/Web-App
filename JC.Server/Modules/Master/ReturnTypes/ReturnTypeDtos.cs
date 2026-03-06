using System;

namespace JC.Server.Modules.Master.ReturnTypes
{
    public class ReturnTypeDto
    {
        public int ReturnTypeID { get; set; }
        public string ReturnTypeCode { get; set; } = null!;
        public string ReturnTypeName { get; set; } = null!;
        public string? Description { get; set; }
        public bool isActive { get; set; }
    }

    public class CreateReturnTypeDto
    {
        public string ReturnTypeCode { get; set; } = null!;
        public string ReturnTypeName { get; set; } = null!;
        public string? Description { get; set; }
        public bool IsActive { get; set; } = true;
    }

    public class UpdateReturnTypeDto
    {
        public int ReturnTypeID { get; set; }
        public string ReturnTypeCode { get; set; } = null!;
        public string ReturnTypeName { get; set; } = null!;
        public string? Description { get; set; }
        public bool? IsActive { get; set; }
    }
}

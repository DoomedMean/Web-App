using System;

namespace JC.Server.Modules.Suppliers
{
    public class SupplierDto
    {
        public int SupplierID { get; set; }
        public string SupplierCode { get; set; } = null!;
        public string SupplierName { get; set; } = null!;
        public string? Description { get; set; }
        public bool isActive { get; set; }
    }

    public class CreateSupplierDto
    {
        public string SupplierCode { get; set; } = null!;
        public string SupplierName { get; set; } = null!;
        public string? Description { get; set; }
        public bool IsActive { get; set; } = true;
    }

    public class UpdateSupplierDto
    {
        public int SupplierID { get; set; }
        public string SupplierCode { get; set; } = null!;
        public string SupplierName { get; set; } = null!;
        public string? Description { get; set; }
        public bool? IsActive { get; set; }
    }
}

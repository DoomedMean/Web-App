using System;

namespace JC.Server.Modules.Master.PurchaseOrderTypes
{
    public class PurchaseOrderTypeDto
    {
        public int PurchaseOrderTypeID { get; set; }
        public string PurchaseOrderTypeCode { get; set; } = null!;
        public string PurchaseOrderTypeName { get; set; } = null!;
        public string? Description { get; set; }
        public bool IsActive { get; set; }
    }

    public class CreatePurchaseOrderTypeDto
    {
        public string PurchaseOrderTypeCode { get; set; } = null!;
        public string PurchaseOrderTypeName { get; set; } = null!;
        public string? Description { get; set; }
        public bool IsActive { get; set; } = true;
    }

    public class UpdatePurchaseOrderTypeDto
    {
        public string PurchaseOrderTypeCode { get; set; } = null!;
        public string PurchaseOrderTypeName { get; set; } = null!;
        public string? Description { get; set; }
        public bool IsActive { get; set; }
    }
}

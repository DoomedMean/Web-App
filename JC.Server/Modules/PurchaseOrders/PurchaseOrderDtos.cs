using System;
using System.Collections.Generic;

namespace JC.Server.Modules.PurchaseOrders
{
    public class PurchaseOrderDto
    {
        public int PurchaseOrderID { get; set; }
        public string PurchaseOrderNo { get; set; } = null!;
        public int SupplierID { get; set; }
        public string SupplierName { get; set; } = null!;
        public int PurchaseOrderTypeID { get; set; }
        public string PurchaseOrderTypeName { get; set; } = null!;
        public DateTime OrderDate { get; set; }
        public decimal TotalAmount { get; set; }
        public string Status { get; set; } = null!;
        public DateTime CreatedAt { get; set; }
        public string CreatedBy { get; set; } = null!;
        public DateTime UpdatedAt { get; set; }
        public string UpdatedBy { get; set; } = null!;
        public List<PurchaseOrderDetailDto> Details { get; set; } = new List<PurchaseOrderDetailDto>();
    }

    public class PurchaseOrderDetailDto
    {
        public int PurchaseOrderDetailID { get; set; }
        public int PurchaseOrderID { get; set; }
        public int ProductID { get; set; }
        public string ProductName { get; set; } = null!;
        public int QtyOrderedBase { get; set; }
        public decimal PricePerUnit { get; set; }
        public decimal SubTotal { get; set; }
    }

    public class CreatePurchaseOrderDto
    {
        public int SupplierID { get; set; }
        public int PurchaseOrderTypeID { get; set; }
        public DateTime OrderDate { get; set; }
        public string Status { get; set; } = "Draft";
        public List<CreatePurchaseOrderDetailDto> Details { get; set; } = new List<CreatePurchaseOrderDetailDto>();
    }

    public class CreatePurchaseOrderDetailDto
    {
        public int ProductID { get; set; }
        public int QtyOrderedBase { get; set; }
        public decimal PricePerUnit { get; set; }
    }

    public class UpdatePurchaseOrderDto
    {
        public int SupplierID { get; set; }
        public int PurchaseOrderTypeID { get; set; }
        public DateTime OrderDate { get; set; }
        public string Status { get; set; } = null!;
        public List<UpdatePurchaseOrderDetailDto> Details { get; set; } = new List<UpdatePurchaseOrderDetailDto>();
    }

    public class UpdatePurchaseOrderDetailDto
    {
        public int? PurchaseOrderDetailID { get; set; }
        public int ProductID { get; set; }
        public int QtyOrderedBase { get; set; }
        public decimal PricePerUnit { get; set; }
    }
}

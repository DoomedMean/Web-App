using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

namespace JC.Server.Models;

[Table("PurchaseOrder")]
[Index("PurchaseOrderNo", Name = "UQ_PurchaseOrder_PurchaseOrderNo", IsUnique = true)]
public partial class PurchaseOrder
{
    [StringLength(20)]
    [Unicode(false)]
    public string PurchaseOrderNo { get; set; } = null!;

    [StringLength(20)]
    [Unicode(false)]
    public string PurchaseOrderTypeName { get; set; } = null!;

    [StringLength(255)]
    [Unicode(false)]
    public string SupplierName { get; set; } = null!;

    [Precision(3)]
    public DateTime OrderDate { get; set; }

    [Column(TypeName = "decimal(18, 2)")]
    public decimal TotalAmount { get; set; }

    [StringLength(20)]
    [Unicode(false)]
    public string Status { get; set; } = null!;

    [Precision(3)]
    public DateTime CreatedAt { get; set; }

    [StringLength(50)]
    [Unicode(false)]
    public string CreatedBy { get; set; } = null!;

    [Precision(3)]
    public DateTime UpdatedAt { get; set; }

    [StringLength(50)]
    [Unicode(false)]
    public string UpdatedBy { get; set; } = null!;

    [Key]
    public int PurchaseOrderID { get; set; }

    public int PurchaseOrderTypeID { get; set; }

    [StringLength(10)]
    [Unicode(false)]
    public string PurchaseOrderTypeCode { get; set; } = null!;

    public int SupplierID { get; set; }

    [StringLength(10)]
    [Unicode(false)]
    public string SupplierCode { get; set; } = null!;

    [InverseProperty("PurchaseOrder")]
    public virtual ICollection<PurchaseOrderDetail> PurchaseOrderDetails { get; set; } = new List<PurchaseOrderDetail>();

    [ForeignKey("PurchaseOrderTypeID")]
    [InverseProperty("PurchaseOrders")]
    public virtual PurchaseOrderType PurchaseOrderType { get; set; } = null!;

    [InverseProperty("PurchaseOrder")]
    public virtual ICollection<PurchaseReceipt> PurchaseReceipts { get; set; } = new List<PurchaseReceipt>();

    [ForeignKey("SupplierID")]
    [InverseProperty("PurchaseOrders")]
    public virtual Supplier Supplier { get; set; } = null!;

    [InverseProperty("PurchaseOrder")]
    public virtual ICollection<SupplierInvoice> SupplierInvoices { get; set; } = new List<SupplierInvoice>();
}

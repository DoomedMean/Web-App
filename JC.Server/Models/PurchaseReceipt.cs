using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

namespace JC.Server.Models;

[Table("PurchaseReceipt")]
[Index("SupplierID", "DeliveryOrderNo", Name = "IX_PurchaseReceipt")]
[Index("PurchaseReceiptNo", Name = "UQ_PurchaseReceipt_PurchaseReceiptNo", IsUnique = true)]
public partial class PurchaseReceipt
{
    [StringLength(20)]
    [Unicode(false)]
    public string PurchaseReceiptNo { get; set; } = null!;

    [StringLength(20)]
    [Unicode(false)]
    public string PurchaseOrderNo { get; set; } = null!;

    [Precision(3)]
    public DateTime ReceiptDate { get; set; }

    [StringLength(100)]
    [Unicode(false)]
    public string LocationName { get; set; } = null!;

    [StringLength(255)]
    [Unicode(false)]
    public string SupplierName { get; set; } = null!;

    [StringLength(30)]
    [Unicode(false)]
    public string? DeliveryOrderNo { get; set; }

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
    public int PurchaseReceiptID { get; set; }

    public int PurchaseOrderID { get; set; }

    public int LocationID { get; set; }

    [StringLength(10)]
    [Unicode(false)]
    public string LocationCode { get; set; } = null!;

    public int SupplierID { get; set; }

    [StringLength(10)]
    [Unicode(false)]
    public string SupplierCode { get; set; } = null!;

    [ForeignKey("LocationID")]
    [InverseProperty("PurchaseReceipts")]
    public virtual Location Location { get; set; } = null!;

    [ForeignKey("PurchaseOrderID")]
    [InverseProperty("PurchaseReceipts")]
    public virtual PurchaseOrder PurchaseOrder { get; set; } = null!;

    [InverseProperty("PurchaseReceipt")]
    public virtual ICollection<PurchaseReceiptDetail> PurchaseReceiptDetails { get; set; } = new List<PurchaseReceiptDetail>();

    [InverseProperty("PurchaseReceipt")]
    public virtual ICollection<PurchaseReturn> PurchaseReturns { get; set; } = new List<PurchaseReturn>();

    [ForeignKey("SupplierID")]
    [InverseProperty("PurchaseReceipts")]
    public virtual Supplier Supplier { get; set; } = null!;
}

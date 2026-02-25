using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

namespace JC.Server.Models;

[Table("PurchaseReturn")]
[Index("PurchaseReturnNo", Name = "UQ_PurchaseReturn_PurchaseReturnNo", IsUnique = true)]
public partial class PurchaseReturn
{
    [StringLength(20)]
    [Unicode(false)]
    public string PurchaseReturnNo { get; set; } = null!;

    [StringLength(20)]
    [Unicode(false)]
    public string PurchaseReceiptNo { get; set; } = null!;

    [Precision(3)]
    public DateTime ReturnDate { get; set; }

    [StringLength(100)]
    [Unicode(false)]
    public string LocationName { get; set; } = null!;

    [StringLength(255)]
    [Unicode(false)]
    public string SupplierName { get; set; } = null!;

    [StringLength(100)]
    [Unicode(false)]
    public string ReasonName { get; set; } = null!;

    [StringLength(255)]
    [Unicode(false)]
    public string? Description { get; set; }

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
    public int PurchaseReturnID { get; set; }

    public int PurchaseReceiptID { get; set; }

    public int LocationID { get; set; }

    [StringLength(10)]
    [Unicode(false)]
    public string LocationCode { get; set; } = null!;

    public int SupplierID { get; set; }

    [StringLength(10)]
    [Unicode(false)]
    public string SupplierCode { get; set; } = null!;

    public int ReasonID { get; set; }

    [StringLength(10)]
    [Unicode(false)]
    public string ReasonCode { get; set; } = null!;

    [ForeignKey("LocationID")]
    [InverseProperty("PurchaseReturns")]
    public virtual Location Location { get; set; } = null!;

    [ForeignKey("PurchaseReceiptID")]
    [InverseProperty("PurchaseReturns")]
    public virtual PurchaseReceipt PurchaseReceipt { get; set; } = null!;

    [InverseProperty("PurchaseReturn")]
    public virtual ICollection<PurchaseReturnDetail> PurchaseReturnDetails { get; set; } = new List<PurchaseReturnDetail>();

    [ForeignKey("ReasonID")]
    [InverseProperty("PurchaseReturns")]
    public virtual Reason Reason { get; set; } = null!;

    [ForeignKey("SupplierID")]
    [InverseProperty("PurchaseReturns")]
    public virtual Supplier Supplier { get; set; } = null!;
}

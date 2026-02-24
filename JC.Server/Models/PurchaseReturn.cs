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
    [Key]
    public int PurchaseReturnID { get; set; }

    [StringLength(20)]
    [Unicode(false)]
    public string PurchaseReturnNo { get; set; } = null!;

    public int LocationID { get; set; }

    public int? PurchaseID { get; set; }

    public int SupplierID { get; set; }

    [StringLength(20)]
    [Unicode(false)]
    public string Status { get; set; } = null!;

    public int ReasonID { get; set; }

    [StringLength(255)]
    [Unicode(false)]
    public string? Description { get; set; }

    [Precision(3)]
    public DateTime CreatedAt { get; set; }

    [StringLength(50)]
    [Unicode(false)]
    public string CreatedBy { get; set; } = null!;

    [ForeignKey("LocationID")]
    [InverseProperty("PurchaseReturns")]
    public virtual Location Location { get; set; } = null!;

    [ForeignKey("PurchaseID")]
    [InverseProperty("PurchaseReturns")]
    public virtual PurchaseReceipt? Purchase { get; set; }

    [InverseProperty("PurchaseReturn")]
    public virtual ICollection<PurchaseReturnDetail> PurchaseReturnDetails { get; set; } = new List<PurchaseReturnDetail>();

    [ForeignKey("ReasonID")]
    [InverseProperty("PurchaseReturns")]
    public virtual Reason Reason { get; set; } = null!;

    [ForeignKey("SupplierID")]
    [InverseProperty("PurchaseReturns")]
    public virtual Supplier Supplier { get; set; } = null!;
}

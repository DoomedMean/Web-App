using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

namespace JC.Server.Models;

[Table("Reason", Schema = "master")]
[Index("ReasonCode", Name = "UQ_Reason_ReasonCode", IsUnique = true)]
public partial class Reason
{
    [Key]
    public int ReasonID { get; set; }

    [StringLength(10)]
    [Unicode(false)]
    public string ReasonCode { get; set; } = null!;

    [StringLength(100)]
    [Unicode(false)]
    public string ReasonName { get; set; } = null!;

    [StringLength(255)]
    [Unicode(false)]
    public string? Description { get; set; }

    public bool isActive { get; set; }

    [Precision(3)]
    public DateTime UpdatedAt { get; set; }

    [StringLength(50)]
    [Unicode(false)]
    public string UpdatedBy { get; set; } = null!;

    [InverseProperty("Reason")]
    public virtual ICollection<PurchaseReturnDetail> PurchaseReturnDetails { get; set; } = new List<PurchaseReturnDetail>();

    [InverseProperty("Reason")]
    public virtual ICollection<SalesReturnDetail> SalesReturnDetails { get; set; } = new List<SalesReturnDetail>();

    [InverseProperty("Reason")]
    public virtual ICollection<StockAdjustment> StockAdjustments { get; set; } = new List<StockAdjustment>();

    [InverseProperty("Reason")]
    public virtual ICollection<TransactionReversal> TransactionReversals { get; set; } = new List<TransactionReversal>();
}

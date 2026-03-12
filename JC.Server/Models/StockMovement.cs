using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

namespace JC.Server.Models;

[Table("StockMovement")]
[Index("LocationID", "ProductID", Name = "IX_StockMovement")]
public partial class StockMovement
{
    [Key]
    public int MovementID { get; set; }

    public int LocationID { get; set; }

    public int ProductID { get; set; }

    public int TransactionTypeID { get; set; }

    [StringLength(20)]
    [Unicode(false)]
    public string TransactionNo { get; set; } = null!;

    public int Qty { get; set; }

    [Precision(3)]
    public DateTime CreatedAt { get; set; }

    [StringLength(50)]
    [Unicode(false)]
    public string CreatedBy { get; set; } = null!;

    [ForeignKey("LocationID")]
    [InverseProperty("StockMovements")]
    public virtual Location Location { get; set; } = null!;

    [ForeignKey("ProductID")]
    [InverseProperty("StockMovements")]
    public virtual Product Product { get; set; } = null!;

    [InverseProperty("Movement")]
    public virtual ICollection<PurchaseReceiptDetail> PurchaseReceiptDetails { get; set; } = new List<PurchaseReceiptDetail>();

    [InverseProperty("PurchaseReturnDetailNavigation")]
    public virtual PurchaseReturnDetail? PurchaseReturnDetail { get; set; }

    [InverseProperty("Movement")]
    public virtual ICollection<SalesReturnDetail> SalesReturnDetails { get; set; } = new List<SalesReturnDetail>();

    [InverseProperty("Movement")]
    public virtual ICollection<StockAdjustmentDetail> StockAdjustmentDetails { get; set; } = new List<StockAdjustmentDetail>();

    [InverseProperty("Movement")]
    public virtual ICollection<StockOpnameDetail> StockOpnameDetails { get; set; } = new List<StockOpnameDetail>();

    [ForeignKey("TransactionTypeID")]
    [InverseProperty("StockMovements")]
    public virtual TransactionType TransactionType { get; set; } = null!;
}

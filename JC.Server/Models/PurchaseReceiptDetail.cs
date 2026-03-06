using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

namespace JC.Server.Models;

[Table("PurchaseReceiptDetail")]
public partial class PurchaseReceiptDetail
{
    public int PurchaseReceiptID { get; set; }

    public int? MovementID { get; set; }

    [StringLength(150)]
    [Unicode(false)]
    public string ProductName { get; set; } = null!;

    [StringLength(30)]
    [Unicode(false)]
    public string UoMReceiptName { get; set; } = null!;

    [Column(TypeName = "decimal(18, 6)")]
    public decimal ConversionFactor { get; set; }

    public int QtyReceipt { get; set; }

    public int QtyReceiptBase { get; set; }

    public int QtyRejected { get; set; }

    public int QtyRejectedBase { get; set; }

    public int QtyReturned { get; set; }

    public int QtyReturnedBase { get; set; }

    [Column(TypeName = "decimal(18, 2)")]
    public decimal PricePerUoM { get; set; }

    [Key]
    public int PurchaseReceiptDetailID { get; set; }

    public int ProductID { get; set; }

    [StringLength(10)]
    [Unicode(false)]
    public string ProductCode { get; set; } = null!;

    public int UoMReceiptID { get; set; }

    [StringLength(10)]
    [Unicode(false)]
    public string UoMReceiptCode { get; set; } = null!;

    [ForeignKey("MovementID")]
    [InverseProperty("PurchaseReceiptDetails")]
    public virtual StockMovement? Movement { get; set; }

    [ForeignKey("ProductID")]
    [InverseProperty("PurchaseReceiptDetails")]
    public virtual Product Product { get; set; } = null!;

    [ForeignKey("PurchaseReceiptID")]
    [InverseProperty("PurchaseReceiptDetails")]
    public virtual PurchaseReceipt PurchaseReceipt { get; set; } = null!;

    [ForeignKey("UoMReceiptID")]
    [InverseProperty("PurchaseReceiptDetails")]
    public virtual UoM UoMReceipt { get; set; } = null!;
}

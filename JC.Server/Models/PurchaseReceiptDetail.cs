using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

namespace JC.Server.Models;

[Table("PurchaseReceiptDetail")]
public partial class PurchaseReceiptDetail
{
    [Key]
    public int PurchaseReceiptDetailID { get; set; }

    public int PurchaseReceiptID { get; set; }

    public int ProductID { get; set; }

    public int QtyOrderedBase { get; set; }

    public int QtyReceivedBase { get; set; }

    public int QtyRejectedBase { get; set; }

    [Column(TypeName = "decimal(18, 2)")]
    public decimal PricePerUnit { get; set; }

    [ForeignKey("ProductID")]
    [InverseProperty("PurchaseReceiptDetails")]
    public virtual Product Product { get; set; } = null!;

    [ForeignKey("PurchaseReceiptID")]
    [InverseProperty("PurchaseReceiptDetails")]
    public virtual PurchaseReceipt PurchaseReceipt { get; set; } = null!;
}

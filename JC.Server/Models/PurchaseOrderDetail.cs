using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

namespace JC.Server.Models;

[Table("PurchaseOrderDetail")]
public partial class PurchaseOrderDetail
{
    [Key]
    public int PurchaseOrderDetailID { get; set; }

    [StringLength(150)]
    [Unicode(false)]
    public string ProductName { get; set; } = null!;

    [StringLength(30)]
    [Unicode(false)]
    public string UoMOrderName { get; set; } = null!;

    [Column(TypeName = "decimal(18, 6)")]
    public decimal ConversionFactor { get; set; }

    public int QtyOrder { get; set; }

    public int QtyOrderBase { get; set; }

    [Column(TypeName = "decimal(18, 2)")]
    public decimal PricePerUoM { get; set; }

    public int QtyReceipt { get; set; }

    public int QtyReceiptBase { get; set; }

    public int PurchaseOrderID { get; set; }

    public int ProductID { get; set; }

    [StringLength(10)]
    [Unicode(false)]
    public string ProductCode { get; set; } = null!;

    public int UoMOrderID { get; set; }

    [StringLength(10)]
    [Unicode(false)]
    public string UoMOrderCode { get; set; } = null!;

    [ForeignKey("ProductID")]
    [InverseProperty("PurchaseOrderDetails")]
    public virtual Product Product { get; set; } = null!;

    [ForeignKey("PurchaseOrderID")]
    [InverseProperty("PurchaseOrderDetails")]
    public virtual PurchaseOrder PurchaseOrder { get; set; } = null!;

    [ForeignKey("UoMOrderID")]
    [InverseProperty("PurchaseOrderDetails")]
    public virtual UoM UoMOrder { get; set; } = null!;
}

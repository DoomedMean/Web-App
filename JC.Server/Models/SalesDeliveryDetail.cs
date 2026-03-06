using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

namespace JC.Server.Models;

[Table("SalesDeliveryDetail")]
public partial class SalesDeliveryDetail
{
    public int SalesDeliveryID { get; set; }

    public int MovementID { get; set; }

    [StringLength(150)]
    [Unicode(false)]
    public string ProductName { get; set; } = null!;

    [StringLength(30)]
    [Unicode(false)]
    public string UoMDeliveryName { get; set; } = null!;

    [Column(TypeName = "decimal(18, 6)")]
    public decimal ConversionFactor { get; set; }

    public int QtyDelivered { get; set; }

    public int QtyDeliveredBase { get; set; }

    public int QtyReturned { get; set; }

    public int QtyReturnedBase { get; set; }

    [Column(TypeName = "decimal(18, 2)")]
    public decimal PricePerUoM { get; set; }

    [Key]
    public int SalesDeliveryDetailID { get; set; }

    public int ProductID { get; set; }

    [StringLength(10)]
    [Unicode(false)]
    public string ProductCode { get; set; } = null!;

    public int UoMDeliveryID { get; set; }

    [StringLength(10)]
    [Unicode(false)]
    public string UoMDeliveryCode { get; set; } = null!;

    [ForeignKey("ProductID")]
    [InverseProperty("SalesDeliveryDetails")]
    public virtual Product Product { get; set; } = null!;

    [ForeignKey("SalesDeliveryID")]
    [InverseProperty("SalesDeliveryDetails")]
    public virtual SalesDelivery SalesDelivery { get; set; } = null!;

    [ForeignKey("UoMDeliveryID")]
    [InverseProperty("SalesDeliveryDetails")]
    public virtual UoM UoMDelivery { get; set; } = null!;
}

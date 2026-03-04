using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

namespace JC.Server.Models;

[Table("SalesReturnDetail")]
public partial class SalesReturnDetail
{
    public int SalesReturnID { get; set; }

    public int? MovementID { get; set; }

    [StringLength(10)]
    public string ProductName { get; set; } = null!;

    [StringLength(10)]
    [Unicode(false)]
    public string UoMReturnName { get; set; } = null!;

    [StringLength(50)]
    [Unicode(false)]
    public string ReturnTypeName { get; set; } = null!;

    [StringLength(100)]
    [Unicode(false)]
    public string ReasonName { get; set; } = null!;

    [Column(TypeName = "decimal(18, 6)")]
    public decimal ConversionFactor { get; set; }

    public int QtyReturn { get; set; }

    public int QtyReturnBase { get; set; }

    [Column(TypeName = "decimal(18, 2)")]
    public decimal PricePerUoM { get; set; }

    [Column(TypeName = "decimal(18, 2)")]
    public decimal? PriceReturn { get; set; }

    [Key]
    public int SalesReturnDetailID { get; set; }

    public int ProductID { get; set; }

    [StringLength(10)]
    public string ProductCode { get; set; } = null!;

    public int UoMReturnID { get; set; }

    [StringLength(30)]
    [Unicode(false)]
    public string UoMReturnCode { get; set; } = null!;

    public int ReturnTypeID { get; set; }

    [StringLength(10)]
    [Unicode(false)]
    public string ReturnTypeCode { get; set; } = null!;

    public int ReasonID { get; set; }

    [StringLength(10)]
    [Unicode(false)]
    public string ReasonCode { get; set; } = null!;

    [ForeignKey("MovementID")]
    [InverseProperty("SalesReturnDetails")]
    public virtual StockMovement? Movement { get; set; }

    [ForeignKey("ProductID")]
    [InverseProperty("SalesReturnDetails")]
    public virtual Product Product { get; set; } = null!;

    [ForeignKey("ReasonID")]
    [InverseProperty("SalesReturnDetails")]
    public virtual Reason Reason { get; set; } = null!;

    [ForeignKey("ReturnTypeID")]
    [InverseProperty("SalesReturnDetails")]
    public virtual ReturnType ReturnType { get; set; } = null!;

    [ForeignKey("SalesReturnID")]
    [InverseProperty("SalesReturnDetails")]
    public virtual SalesReturn SalesReturn { get; set; } = null!;

    [ForeignKey("UoMReturnID")]
    [InverseProperty("SalesReturnDetails")]
    public virtual UoM UoMReturn { get; set; } = null!;
}

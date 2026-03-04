using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

namespace JC.Server.Models;

[Table("SalesOrderDetail")]
public partial class SalesOrderDetail
{
    public int SalesOrderID { get; set; }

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

    public int QtyDelivered { get; set; }

    public int QtyDeliveredBase { get; set; }

    [Key]
    public int SalesOrderDetailID { get; set; }

    public int ProductID { get; set; }

    [StringLength(10)]
    [Unicode(false)]
    public string ProductCode { get; set; } = null!;

    public int UoMOrderID { get; set; }

    [StringLength(10)]
    [Unicode(false)]
    public string UoMOrderCode { get; set; } = null!;

    [ForeignKey("ProductID")]
    [InverseProperty("SalesOrderDetails")]
    public virtual Product Product { get; set; } = null!;

    [ForeignKey("SalesOrderID")]
    [InverseProperty("SalesOrderDetails")]
    public virtual SalesOrder SalesOrder { get; set; } = null!;
}

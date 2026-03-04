using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

namespace JC.Server.Models;

[Table("StockAdjustmentDetail")]
public partial class StockAdjustmentDetail
{
    [Key]
    public int StockAdjustmentDetailID { get; set; }

    public int StockAdjustmentID { get; set; }

    public int MovementID { get; set; }

    [StringLength(150)]
    [Unicode(false)]
    public string ProductName { get; set; } = null!;

    public int QtyBase { get; set; }

    public int ProductID { get; set; }

    [StringLength(10)]
    [Unicode(false)]
    public string ProductCode { get; set; } = null!;

    [ForeignKey("MovementID")]
    [InverseProperty("StockAdjustmentDetails")]
    public virtual StockMovement Movement { get; set; } = null!;

    [ForeignKey("ProductID")]
    [InverseProperty("StockAdjustmentDetails")]
    public virtual Product Product { get; set; } = null!;

    [ForeignKey("StockAdjustmentID")]
    [InverseProperty("StockAdjustmentDetails")]
    public virtual StockAdjustment StockAdjustment { get; set; } = null!;
}

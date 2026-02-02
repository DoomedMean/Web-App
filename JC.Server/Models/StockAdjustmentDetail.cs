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

    public int ProductID { get; set; }

    public int QtyBase { get; set; }

    [ForeignKey("ProductID")]
    [InverseProperty("StockAdjustmentDetails")]
    public virtual Product Product { get; set; } = null!;

    [ForeignKey("StockAdjustmentID")]
    [InverseProperty("StockAdjustmentDetails")]
    public virtual StockAdjustment StockAdjustment { get; set; } = null!;
}

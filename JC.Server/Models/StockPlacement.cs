using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

namespace JC.Server.Models;

[PrimaryKey("BinID", "LocationID", "ProductID")]
[Table("StockPlacement")]
public partial class StockPlacement
{
    [Key]
    public int BinID { get; set; }

    [Key]
    public int LocationID { get; set; }

    [Key]
    public int ProductID { get; set; }

    public int QtyBase { get; set; }

    [Precision(3)]
    public DateTime UpdatedAt { get; set; }

    [ForeignKey("BinID")]
    [InverseProperty("StockPlacements")]
    public virtual Bin Bin { get; set; } = null!;

    [ForeignKey("LocationID")]
    [InverseProperty("StockPlacements")]
    public virtual Location Location { get; set; } = null!;

    [ForeignKey("ProductID")]
    [InverseProperty("StockPlacements")]
    public virtual Product Product { get; set; } = null!;
}

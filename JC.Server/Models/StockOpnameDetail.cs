using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

namespace JC.Server.Models;

[Table("StockOpnameDetail")]
public partial class StockOpnameDetail
{
    [Key]
    public int StockOpnameDetailID { get; set; }

    public int StockOpnameID { get; set; }

    public int? MovementID { get; set; }

    [StringLength(150)]
    [Unicode(false)]
    public string ProductName { get; set; } = null!;

    public int QtyBase { get; set; }

    public int ProductID { get; set; }

    [StringLength(10)]
    [Unicode(false)]
    public string ProductCode { get; set; } = null!;

    [ForeignKey("MovementID")]
    [InverseProperty("StockOpnameDetails")]
    public virtual StockMovement? Movement { get; set; }

    [ForeignKey("ProductID")]
    [InverseProperty("StockOpnameDetails")]
    public virtual Product Product { get; set; } = null!;

    [ForeignKey("StockOpnameID")]
    [InverseProperty("StockOpnameDetails")]
    public virtual StockOpname StockOpname { get; set; } = null!;
}

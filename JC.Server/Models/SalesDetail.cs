using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

namespace JC.Server.Models;

[Table("SalesDetail")]
public partial class SalesDetail
{
    [Key]
    public int SalesDetailID { get; set; }

    public int SalesID { get; set; }

    public int ProductID { get; set; }

    public int QtyBase { get; set; }

    [Column(TypeName = "decimal(18, 2)")]
    public decimal PricePerUnit { get; set; }

    [ForeignKey("ProductID")]
    [InverseProperty("SalesDetails")]
    public virtual Product Product { get; set; } = null!;

    [ForeignKey("SalesID")]
    [InverseProperty("SalesDetails")]
    public virtual Sale Sales { get; set; } = null!;
}

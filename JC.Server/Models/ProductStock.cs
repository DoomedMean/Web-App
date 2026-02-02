using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

namespace JC.Server.Models;

[Table("ProductStock")]
public partial class ProductStock
{
    public int LocationID { get; set; }

    [Key]
    public int ProductID { get; set; }

    public int Stock { get; set; }

    [Precision(3)]
    public DateTime UpdatedAt { get; set; }

    [ForeignKey("LocationID")]
    [InverseProperty("ProductStocks")]
    public virtual Location Location { get; set; } = null!;

    [ForeignKey("ProductID")]
    [InverseProperty("ProductStock")]
    public virtual Product Product { get; set; } = null!;
}

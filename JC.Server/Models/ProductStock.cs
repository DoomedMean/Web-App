using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

namespace JC.Server.Models;

[Keyless]
[Table("ProductStock")]
[Index("LocationID", "ProductID", Name = "IX_ProductStock", IsUnique = true)]
public partial class ProductStock
{
    public int LocationID { get; set; }

    public int ProductID { get; set; }

    public int Stock { get; set; }

    [Precision(3)]
    public DateTime UpdatedAt { get; set; }

    [ForeignKey("LocationID")]
    public virtual Location Location { get; set; } = null!;

    [ForeignKey("ProductID")]
    public virtual Product Product { get; set; } = null!;
}

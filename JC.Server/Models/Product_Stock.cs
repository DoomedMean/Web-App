using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

namespace JC.Server.Models;

public partial class Product_Stock
{
    [Key]
    public int ProductID { get; set; }

    public int Stock { get; set; }

    [Precision(3)]
    public DateTime UpdatedAt { get; set; }

    [ForeignKey("ProductID")]
    [InverseProperty("Product_Stock")]
    public virtual Product Product { get; set; } = null!;
}

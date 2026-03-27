using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

namespace JC.Server.Models;

public partial class CartItem
{
    [Key]
    public long CartItemID { get; set; }

    public long? CartID { get; set; }

    public int ProductID { get; set; }

    public int Qty { get; set; }

    [Column(TypeName = "decimal(18, 2)")]
    public decimal Price { get; set; }

    [ForeignKey("CartID")]
    [InverseProperty("CartItems")]
    public virtual Cart? Cart { get; set; }
}

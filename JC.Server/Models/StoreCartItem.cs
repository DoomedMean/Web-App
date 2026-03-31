using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

namespace JC.Server.Models;

public partial class StoreCartItem
{
    [Key]
    public long StoreCartItemID { get; set; }

    public long? StoreCartID { get; set; }

    [StringLength(150)]
    [Unicode(false)]
    public string ProductName { get; set; } = null!;

    [StringLength(30)]
    [Unicode(false)]
    public string UomName { get; set; } = null!;

    public int Qty { get; set; }

    [Column(TypeName = "decimal(18, 2)")]
    public decimal PricePerUom { get; set; }

    [Column(TypeName = "decimal(18, 2)")]
    public decimal TotalPriceItem { get; set; }

    public int ProductID { get; set; }

    [StringLength(10)]
    [Unicode(false)]
    public string ProductCode { get; set; } = null!;

    public int UomID { get; set; }

    [StringLength(10)]
    [Unicode(false)]
    public string UomCode { get; set; } = null!;

    [ForeignKey("StoreCartID")]
    [InverseProperty("StoreCartItems")]
    public virtual StoreCart? StoreCart { get; set; }
}

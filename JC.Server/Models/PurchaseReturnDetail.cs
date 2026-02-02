using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

namespace JC.Server.Models;

[Table("PurchaseReturnDetail")]
public partial class PurchaseReturnDetail
{
    [Key]
    public int PurchaseReturnDetailID { get; set; }

    public int PurchaseReturnID { get; set; }

    public int ProductID { get; set; }

    public int QtyBase { get; set; }

    [ForeignKey("ProductID")]
    [InverseProperty("PurchaseReturnDetails")]
    public virtual Product Product { get; set; } = null!;

    [ForeignKey("PurchaseReturnID")]
    [InverseProperty("PurchaseReturnDetails")]
    public virtual PurchaseReturn PurchaseReturn { get; set; } = null!;
}

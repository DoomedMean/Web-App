using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

namespace JC.Server.Models;

[Table("SalesReturnDetail")]
public partial class SalesReturnDetail
{
    [Key]
    public int SalesReturnDetailID { get; set; }

    public int SalesReturnID { get; set; }

    public int ProductID { get; set; }

    public int QtyBase { get; set; }

    [StringLength(50)]
    [Unicode(false)]
    public string Condition { get; set; } = null!;

    [ForeignKey("ProductID")]
    [InverseProperty("SalesReturnDetails")]
    public virtual Product Product { get; set; } = null!;

    [ForeignKey("SalesReturnID")]
    [InverseProperty("SalesReturnDetails")]
    public virtual SalesReturn SalesReturn { get; set; } = null!;
}

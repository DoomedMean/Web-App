using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

namespace JC.Server.Models;

public partial class Stock_Movement
{
    [Key]
    public int MovementID { get; set; }

    public int ProductID { get; set; }

    public int Qty { get; set; }

    [StringLength(30)]
    [Unicode(false)]
    public string MovementType { get; set; } = null!;

    [StringLength(50)]
    [Unicode(false)]
    public string TransactionNo { get; set; } = null!;

    [Precision(3)]
    public DateTime CreatedAt { get; set; }

    [StringLength(50)]
    [Unicode(false)]
    public string CreatedBy { get; set; } = null!;

    [ForeignKey("ProductID")]
    [InverseProperty("Stock_Movement")]
    public virtual Product Product { get; set; } = null!;
}

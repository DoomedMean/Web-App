using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

namespace JC.Server.Models;

[Table("TransactionLine")]
public partial class TransactionLine
{
    [Key]
    public int TransactionLineID { get; set; }

    [StringLength(10)]
    [Unicode(false)]
    public string TransactionTypeCode { get; set; } = null!;

    [StringLength(20)]
    [Unicode(false)]
    public string TransactionNo { get; set; } = null!;

    public int ProductID { get; set; }

    [StringLength(150)]
    [Unicode(false)]
    public string ProductName { get; set; } = null!;

    public int UomID { get; set; }

    [StringLength(30)]
    [Unicode(false)]
    public string UomName { get; set; } = null!;

    [Column(TypeName = "decimal(18, 2)")]
    public decimal QtyInput { get; set; }

    [Column(TypeName = "decimal(37, 6)")]
    public decimal? Amount { get; set; }

    [Column(TypeName = "decimal(18, 6)")]
    public decimal ConversionFactor { get; set; }

    [Column(TypeName = "decimal(18, 4)")]
    public decimal UnitPrice { get; set; }

    [Precision(3)]
    public DateTime CreatedAt { get; set; }

    [StringLength(50)]
    [Unicode(false)]
    public string CreatedBy { get; set; } = null!;
}

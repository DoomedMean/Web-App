using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

namespace JC.Server.Models;

[Index("SalesInvoiceNo", Name = "UQ_Sales_SalesInvoiceNo", IsUnique = true)]
[Index("SalesNo", Name = "UQ_Sales_SalesNo", IsUnique = true)]
public partial class Sale
{
    [Key]
    public int SalesID { get; set; }

    [StringLength(20)]
    [Unicode(false)]
    public string SalesNo { get; set; } = null!;

    public int LocationID { get; set; }

    public int? CustomerID { get; set; }

    [Column(TypeName = "decimal(18, 2)")]
    public decimal TotalAmount { get; set; }

    [StringLength(20)]
    [Unicode(false)]
    public string Status { get; set; } = null!;

    [StringLength(20)]
    [Unicode(false)]
    public string? SalesInvoiceNo { get; set; }

    [Precision(3)]
    public DateTime CreatedAt { get; set; }

    [StringLength(50)]
    [Unicode(false)]
    public string CreatedBy { get; set; } = null!;

    [Precision(3)]
    public DateTime UpdatedAt { get; set; }

    [StringLength(50)]
    [Unicode(false)]
    public string UpdatedBy { get; set; } = null!;

    [ForeignKey("CustomerID")]
    [InverseProperty("Sales")]
    public virtual Customer? Customer { get; set; }

    [ForeignKey("LocationID")]
    [InverseProperty("Sales")]
    public virtual Location Location { get; set; } = null!;

    [InverseProperty("Sales")]
    public virtual ICollection<SalesDetail> SalesDetails { get; set; } = new List<SalesDetail>();

    [InverseProperty("Sales")]
    public virtual ICollection<SalesReturn> SalesReturns { get; set; } = new List<SalesReturn>();
}

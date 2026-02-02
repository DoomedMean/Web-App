using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

namespace JC.Server.Models;

[Table("SalesReturn")]
[Index("SalesReturnNo", Name = "UQ_SalesReturn_SalesReturnNo", IsUnique = true)]
public partial class SalesReturn
{
    [Key]
    public int SalesReturnID { get; set; }

    [StringLength(20)]
    [Unicode(false)]
    public string SalesReturnNo { get; set; } = null!;

    public int LocationID { get; set; }

    public int? SalesID { get; set; }

    public int? CustomerID { get; set; }

    public int ReasonID { get; set; }

    [StringLength(255)]
    [Unicode(false)]
    public string? Description { get; set; }

    [Precision(3)]
    public DateTime CreatedAt { get; set; }

    [StringLength(50)]
    [Unicode(false)]
    public string CreatedBy { get; set; } = null!;

    [ForeignKey("CustomerID")]
    [InverseProperty("SalesReturns")]
    public virtual Customer? Customer { get; set; }

    [ForeignKey("LocationID")]
    [InverseProperty("SalesReturns")]
    public virtual Location Location { get; set; } = null!;

    [ForeignKey("ReasonID")]
    [InverseProperty("SalesReturns")]
    public virtual Reason Reason { get; set; } = null!;

    [ForeignKey("SalesID")]
    [InverseProperty("SalesReturns")]
    public virtual Sale? Sales { get; set; }

    [InverseProperty("SalesReturn")]
    public virtual ICollection<SalesReturnDetail> SalesReturnDetails { get; set; } = new List<SalesReturnDetail>();
}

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
    [StringLength(20)]
    [Unicode(false)]
    public string SalesReturnNo { get; set; } = null!;

    [StringLength(20)]
    [Unicode(false)]
    public string? SalesDeliveryNo { get; set; }

    [Precision(3)]
    public DateTime ReturnDate { get; set; }

    [StringLength(100)]
    [Unicode(false)]
    public string LocationName { get; set; } = null!;

    [StringLength(255)]
    [Unicode(false)]
    public string CustomerName { get; set; } = null!;

    [StringLength(255)]
    [Unicode(false)]
    public string? Description { get; set; }

    [Column(TypeName = "decimal(3, 3)")]
    public decimal? TaxAmountInPercent { get; set; }

    [Column(TypeName = "decimal(18, 2)")]
    public decimal? TaxAmount { get; set; }

    [Column(TypeName = "decimal(18, 2)")]
    public decimal? ShippingCost { get; set; }

    [Column(TypeName = "decimal(18, 2)")]
    public decimal? OtherCost { get; set; }

    [Column(TypeName = "decimal(18, 2)")]
    public decimal TotalAmount { get; set; }

    [StringLength(20)]
    [Unicode(false)]
    public string Status { get; set; } = null!;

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

    [Key]
    public int SalesReturnID { get; set; }

    public int? SalesDeliveryID { get; set; }

    public int LocationID { get; set; }

    [StringLength(10)]
    [Unicode(false)]
    public string LocationCode { get; set; } = null!;

    public int CustomerID { get; set; }

    [StringLength(10)]
    [Unicode(false)]
    public string CustomerCode { get; set; } = null!;

    [ForeignKey("CustomerID")]
    [InverseProperty("SalesReturns")]
    public virtual Customer Customer { get; set; } = null!;

    [ForeignKey("LocationID")]
    [InverseProperty("SalesReturns")]
    public virtual Location Location { get; set; } = null!;

    [ForeignKey("SalesDeliveryID")]
    [InverseProperty("SalesReturns")]
    public virtual SalesDelivery? SalesDelivery { get; set; }

    [InverseProperty("SalesReturn")]
    public virtual ICollection<SalesReturnDetail> SalesReturnDetails { get; set; } = new List<SalesReturnDetail>();
}

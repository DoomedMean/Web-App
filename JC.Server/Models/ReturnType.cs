using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

namespace JC.Server.Models;

[Table("ReturnType", Schema = "master")]
[Index("ReturnTypeCode", Name = "IX_ReturnType", IsUnique = true)]
public partial class ReturnType
{
    [Key]
    public int ReturnTypeID { get; set; }

    [StringLength(30)]
    [Unicode(false)]
    public string ReturnTypeCode { get; set; } = null!;

    [StringLength(50)]
    [Unicode(false)]
    public string ReturnTypeName { get; set; } = null!;

    [StringLength(255)]
    [Unicode(false)]
    public string? Description { get; set; }

    public bool isActive { get; set; }

    [Precision(3)]
    public DateTime UpdatedAt { get; set; }

    [StringLength(50)]
    [Unicode(false)]
    public string UpdatedBy { get; set; } = null!;

    [InverseProperty("ReturnType")]
    public virtual ICollection<PurchaseReturnDetail> PurchaseReturnDetails { get; set; } = new List<PurchaseReturnDetail>();

    [InverseProperty("ReturnType")]
    public virtual ICollection<SalesReturnDetail> SalesReturnDetails { get; set; } = new List<SalesReturnDetail>();
}

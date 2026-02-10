using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

namespace JC.Server.Models;

[Table("PurchaseOrderType", Schema = "master")]
[Index("PurchaseOrderTypeCode", Name = "IX_PurchaseOrderType", IsUnique = true)]
public partial class PurchaseOrderType
{
    [Key]
    public int PurchaseOrderTypeID { get; set; }

    [StringLength(10)]
    [Unicode(false)]
    public string PurchaseOrderTypeCode { get; set; } = null!;

    [StringLength(20)]
    [Unicode(false)]
    public string PurchaseOrderTypeName { get; set; } = null!;

    [StringLength(255)]
    [Unicode(false)]
    public string? Description { get; set; }

    public bool IsActive { get; set; }

    [Precision(3)]
    public DateTime UpdatedAt { get; set; }

    [StringLength(50)]
    [Unicode(false)]
    public string UpdatedBy { get; set; } = null!;

    [InverseProperty("PurchaseOrderType")]
    public virtual ICollection<PurchaseOrder> PurchaseOrders { get; set; } = new List<PurchaseOrder>();
}

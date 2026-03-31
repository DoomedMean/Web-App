using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

namespace JC.Server.Models;

[Table("UoM", Schema = "master")]
[Index("UomCode", Name = "IX_UoM", IsUnique = true)]
public partial class UoM
{
    [Key]
    public int UomID { get; set; }

    [StringLength(10)]
    [Unicode(false)]
    public string UomCode { get; set; } = null!;

    [StringLength(30)]
    [Unicode(false)]
    public string UomName { get; set; } = null!;

    [StringLength(255)]
    [Unicode(false)]
    public string? Description { get; set; }

    public bool isActive { get; set; }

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

    [InverseProperty("Uom")]
    public virtual ICollection<ProductUoM> ProductUoMs { get; set; } = new List<ProductUoM>();

    [InverseProperty("BaseUom")]
    public virtual ICollection<Product> Products { get; set; } = new List<Product>();

    [InverseProperty("UoMOrder")]
    public virtual ICollection<PurchaseOrderDetail> PurchaseOrderDetails { get; set; } = new List<PurchaseOrderDetail>();

    [InverseProperty("UoMReceipt")]
    public virtual ICollection<PurchaseReceiptDetail> PurchaseReceiptDetails { get; set; } = new List<PurchaseReceiptDetail>();

    [InverseProperty("UoMReturn")]
    public virtual ICollection<PurchaseReturnDetail> PurchaseReturnDetails { get; set; } = new List<PurchaseReturnDetail>();

    [InverseProperty("UoMDelivery")]
    public virtual ICollection<SalesDeliveryDetail> SalesDeliveryDetails { get; set; } = new List<SalesDeliveryDetail>();

    [InverseProperty("UoMReturn")]
    public virtual ICollection<SalesReturnDetail> SalesReturnDetails { get; set; } = new List<SalesReturnDetail>();

    [InverseProperty("Uom")]
    public virtual ICollection<StoreCart> StoreCarts { get; set; } = new List<StoreCart>();
}

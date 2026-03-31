using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

namespace JC.Server.Models;

[Table("Product", Schema = "master")]
[Index("ProductCode", Name = "UQ_Product_ProductCode", IsUnique = true)]
public partial class Product
{
    [Key]
    public int ProductID { get; set; }

    [StringLength(10)]
    [Unicode(false)]
    public string ProductCode { get; set; } = null!;

    [StringLength(150)]
    [Unicode(false)]
    public string ProductName { get; set; } = null!;

    public int CategoryID { get; set; }

    public int BaseUomID { get; set; }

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

    [ForeignKey("BaseUomID")]
    [InverseProperty("Products")]
    public virtual UoM BaseUom { get; set; } = null!;

    [ForeignKey("CategoryID")]
    [InverseProperty("Products")]
    public virtual Category Category { get; set; } = null!;

    [InverseProperty("Product")]
    public virtual ICollection<InvoiceCustomerDetail> InvoiceCustomerDetails { get; set; } = new List<InvoiceCustomerDetail>();

    [InverseProperty("Product")]
    public virtual ICollection<InvoiceSupplierDetail> InvoiceSupplierDetails { get; set; } = new List<InvoiceSupplierDetail>();

    [InverseProperty("Product")]
    public virtual ICollection<ProductImage> ProductImages { get; set; } = new List<ProductImage>();

    [InverseProperty("Product")]
    public virtual ICollection<ProductUoM> ProductUoMs { get; set; } = new List<ProductUoM>();

    [InverseProperty("Product")]
    public virtual ICollection<PurchaseOrderDetail> PurchaseOrderDetails { get; set; } = new List<PurchaseOrderDetail>();

    [InverseProperty("Product")]
    public virtual ICollection<PurchaseReceiptDetail> PurchaseReceiptDetails { get; set; } = new List<PurchaseReceiptDetail>();

    [InverseProperty("Product")]
    public virtual ICollection<PurchaseReturnDetail> PurchaseReturnDetails { get; set; } = new List<PurchaseReturnDetail>();

    [InverseProperty("Product")]
    public virtual ICollection<SalesDeliveryDetail> SalesDeliveryDetails { get; set; } = new List<SalesDeliveryDetail>();

    [InverseProperty("Product")]
    public virtual ICollection<SalesOrderDetail> SalesOrderDetails { get; set; } = new List<SalesOrderDetail>();

    [InverseProperty("Product")]
    public virtual ICollection<SalesReturnDetail> SalesReturnDetails { get; set; } = new List<SalesReturnDetail>();

    [InverseProperty("Product")]
    public virtual ICollection<StockAdjustmentDetail> StockAdjustmentDetails { get; set; } = new List<StockAdjustmentDetail>();

    [InverseProperty("Product")]
    public virtual ICollection<StockMovement> StockMovements { get; set; } = new List<StockMovement>();

    [InverseProperty("Product")]
    public virtual ICollection<StockOpnameDetail> StockOpnameDetails { get; set; } = new List<StockOpnameDetail>();

    [InverseProperty("Product")]
    public virtual ICollection<StockPlacement> StockPlacements { get; set; } = new List<StockPlacement>();

    [InverseProperty("Product")]
    public virtual ICollection<StoreCart> StoreCarts { get; set; } = new List<StoreCart>();
}

using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

namespace JC.Server.Models;

[Table("SupplierInvoice")]
public partial class SupplierInvoice
{
    [Key]
    public int InvoiceID { get; set; }

    [StringLength(30)]
    [Unicode(false)]
    public string InvoiceNo { get; set; } = null!;

    public int PurchaseOrderID { get; set; }

    public int SupplierID { get; set; }

    [Precision(3)]
    public DateTime InvoiceDate { get; set; }

    [Precision(3)]
    public DateTime DueDate { get; set; }

    [StringLength(30)]
    [Unicode(false)]
    public string Currency { get; set; } = null!;

    [Column(TypeName = "decimal(18, 2)")]
    public decimal TotalAmount { get; set; }

    [Column(TypeName = "decimal(18, 2)")]
    public decimal TaxAmount { get; set; }

    [StringLength(20)]
    [Unicode(false)]
    public string Status { get; set; } = null!;

    [StringLength(50)]
    [Unicode(false)]
    public string CreatedBy { get; set; } = null!;

    [Precision(3)]
    public DateTime CreatedAt { get; set; }

    [StringLength(255)]
    [Unicode(false)]
    public string? Notes { get; set; }

    [ForeignKey("PurchaseOrderID")]
    [InverseProperty("SupplierInvoices")]
    public virtual PurchaseOrder PurchaseOrder { get; set; } = null!;

    [ForeignKey("SupplierID")]
    [InverseProperty("SupplierInvoices")]
    public virtual Supplier Supplier { get; set; } = null!;

    [InverseProperty("Invoice")]
    public virtual ICollection<SupplierInvoiceDetail> SupplierInvoiceDetails { get; set; } = new List<SupplierInvoiceDetail>();
}

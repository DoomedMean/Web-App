using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

namespace JC.Server.Models;

[Table("SupplierInvoiceDetail")]
public partial class SupplierInvoiceDetail
{
    [Key]
    public int InvoiceDetailID { get; set; }

    public int InvoiceID { get; set; }

    public int ProductID { get; set; }

    public int Qty { get; set; }

    [Column(TypeName = "decimal(18, 2)")]
    public decimal UnitPrice { get; set; }

    [Column(TypeName = "decimal(18, 2)")]
    public decimal TotalLine { get; set; }

    [StringLength(255)]
    [Unicode(false)]
    public string? Notes { get; set; }

    [ForeignKey("InvoiceID")]
    [InverseProperty("SupplierInvoiceDetails")]
    public virtual SupplierInvoice Invoice { get; set; } = null!;

    [ForeignKey("ProductID")]
    [InverseProperty("SupplierInvoiceDetails")]
    public virtual Product Product { get; set; } = null!;
}

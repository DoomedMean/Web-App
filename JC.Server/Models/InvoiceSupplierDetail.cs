using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

namespace JC.Server.Models;

[Table("InvoiceSupplierDetail")]
public partial class InvoiceSupplierDetail
{
    [Key]
    public int InvoiceSupplierDetailID { get; set; }

    public int InvoiceSupplierID { get; set; }

    public int ProductID { get; set; }

    public int Qty { get; set; }

    [Column(TypeName = "decimal(18, 2)")]
    public decimal UnitPrice { get; set; }

    [Column(TypeName = "decimal(18, 2)")]
    public decimal TotalLine { get; set; }

    [StringLength(255)]
    [Unicode(false)]
    public string? Notes { get; set; }

    [ForeignKey("InvoiceSupplierID")]
    [InverseProperty("InvoiceSupplierDetails")]
    public virtual InvoiceSupplier InvoiceSupplier { get; set; } = null!;

    [ForeignKey("ProductID")]
    [InverseProperty("InvoiceSupplierDetails")]
    public virtual Product Product { get; set; } = null!;
}

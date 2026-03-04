using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

namespace JC.Server.Models;

[Table("InvoiceCustomerDetail")]
public partial class InvoiceCustomerDetail
{
    [Key]
    public int InvoiceCustomerDetailID { get; set; }

    public int InvoiceCustomerID { get; set; }

    [StringLength(150)]
    [Unicode(false)]
    public string ProductName { get; set; } = null!;

    public int Qty { get; set; }

    [Column(TypeName = "decimal(18, 2)")]
    public decimal UniPrice { get; set; }

    [Column(TypeName = "decimal(18, 2)")]
    public decimal TotalLine { get; set; }

    public int ProductID { get; set; }

    [StringLength(10)]
    [Unicode(false)]
    public string ProductCode { get; set; } = null!;

    [ForeignKey("InvoiceCustomerID")]
    [InverseProperty("InvoiceCustomerDetails")]
    public virtual InvoiceCustomer InvoiceCustomer { get; set; } = null!;

    [ForeignKey("ProductID")]
    [InverseProperty("InvoiceCustomerDetails")]
    public virtual Product Product { get; set; } = null!;
}

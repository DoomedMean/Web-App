using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

namespace JC.Server.Models;

[Table("InvoiceCustomer")]
[Index("InvoiceCustomerNo", Name = "IX_InvoiceCustomer", IsUnique = true)]
public partial class InvoiceCustomer
{
    [StringLength(50)]
    [Unicode(false)]
    public string InvoiceCustomerNo { get; set; } = null!;

    [StringLength(20)]
    [Unicode(false)]
    public string SalesDeliveryNo { get; set; } = null!;

    [StringLength(100)]
    [Unicode(false)]
    public string LocationName { get; set; } = null!;

    [StringLength(255)]
    [Unicode(false)]
    public string CustomerName { get; set; } = null!;

    [Precision(3)]
    public DateTime InvoiceDate { get; set; }

    [Precision(3)]
    public DateTime? DueDate { get; set; }

    [Column(TypeName = "decimal(18, 2)")]
    public decimal TaxAmount { get; set; }

    [Column(TypeName = "decimal(18, 2)")]
    public decimal DiscountAmount { get; set; }

    [Column(TypeName = "decimal(18, 2)")]
    public decimal TotalAmount { get; set; }

    [StringLength(255)]
    [Unicode(false)]
    public string? Notes { get; set; }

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
    public int InvoiceCustomerID { get; set; }

    public int SalesDeliveryID { get; set; }

    public int LocationID { get; set; }

    [StringLength(10)]
    [Unicode(false)]
    public string LocationCode { get; set; } = null!;

    public int CustomerID { get; set; }

    [StringLength(10)]
    [Unicode(false)]
    public string CustomerCode { get; set; } = null!;

    [ForeignKey("CustomerID")]
    [InverseProperty("InvoiceCustomers")]
    public virtual Customer Customer { get; set; } = null!;

    [InverseProperty("InvoiceCustomer")]
    public virtual ICollection<InvoiceCustomerDetail> InvoiceCustomerDetails { get; set; } = new List<InvoiceCustomerDetail>();

    [ForeignKey("LocationID")]
    [InverseProperty("InvoiceCustomers")]
    public virtual Location Location { get; set; } = null!;

    [InverseProperty("InvoiceCustomer")]
    public virtual ICollection<SalesDelivery> SalesDeliveries { get; set; } = new List<SalesDelivery>();

    [ForeignKey("SalesDeliveryID")]
    [InverseProperty("InvoiceCustomers")]
    public virtual SalesDelivery SalesDelivery { get; set; } = null!;
}

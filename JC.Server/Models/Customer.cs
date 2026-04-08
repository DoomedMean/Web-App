using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

namespace JC.Server.Models;

[Table("Customer", Schema = "master")]
[Index("CustomerCode", Name = "IX_Customer", IsUnique = true)]
public partial class Customer
{
    [Key]
    public int CustomerID { get; set; }

    [StringLength(10)]
    [Unicode(false)]
    public string CustomerCode { get; set; } = null!;

    [StringLength(255)]
    [Unicode(false)]
    public string CustomerName { get; set; } = null!;

    [StringLength(30)]
    [Unicode(false)]
    public string? Email { get; set; }

    [StringLength(255)]
    [Unicode(false)]
    public string? Address { get; set; }

    [StringLength(20)]
    [Unicode(false)]
    public string? PhoneNumber { get; set; }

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

    [InverseProperty("Customer")]
    public virtual ICollection<InvoiceCustomer> InvoiceCustomers { get; set; } = new List<InvoiceCustomer>();

    [InverseProperty("Customer")]
    public virtual ICollection<SalesDelivery> SalesDeliveries { get; set; } = new List<SalesDelivery>();

    [InverseProperty("Customer")]
    public virtual ICollection<SalesOrder> SalesOrders { get; set; } = new List<SalesOrder>();

    [InverseProperty("Customer")]
    public virtual ICollection<SalesReturn> SalesReturns { get; set; } = new List<SalesReturn>();
}

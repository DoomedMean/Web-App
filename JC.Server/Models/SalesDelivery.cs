using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

namespace JC.Server.Models;

[Table("SalesDelivery")]
public partial class SalesDelivery
{
    [StringLength(20)]
    [Unicode(false)]
    public string SalesDeliveryNo { get; set; } = null!;

    [StringLength(20)]
    [Unicode(false)]
    public string? SalesOrderNo { get; set; }

    [Precision(3)]
    public DateTime DeliveryDate { get; set; }

    [StringLength(100)]
    [Unicode(false)]
    public string LocationName { get; set; } = null!;

    [StringLength(255)]
    [Unicode(false)]
    public string CustomerName { get; set; } = null!;

    [Column(TypeName = "decimal(18, 2)")]
    public decimal TotalAmount { get; set; }

    [StringLength(50)]
    [Unicode(false)]
    public string InvoiceCustomerNo { get; set; } = null!;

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
    public int SalesDeliveryID { get; set; }

    public int? SalesOrderID { get; set; }

    public int LocationID { get; set; }

    [StringLength(10)]
    [Unicode(false)]
    public string LocationCode { get; set; } = null!;

    public int CustomerID { get; set; }

    [StringLength(10)]
    [Unicode(false)]
    public string CustomerCode { get; set; } = null!;

    public int InvoiceCustomerID { get; set; }

    [ForeignKey("CustomerID")]
    [InverseProperty("SalesDeliveries")]
    public virtual Customer Customer { get; set; } = null!;

    [ForeignKey("InvoiceCustomerID")]
    [InverseProperty("SalesDeliveries")]
    public virtual InvoiceCustomer InvoiceCustomer { get; set; } = null!;

    [InverseProperty("SalesDelivery")]
    public virtual ICollection<InvoiceCustomer> InvoiceCustomers { get; set; } = new List<InvoiceCustomer>();

    [ForeignKey("LocationID")]
    [InverseProperty("SalesDeliveries")]
    public virtual Location Location { get; set; } = null!;

    [InverseProperty("SalesDelivery")]
    public virtual ICollection<SalesDeliveryDetail> SalesDeliveryDetails { get; set; } = new List<SalesDeliveryDetail>();

    [ForeignKey("SalesOrderID")]
    [InverseProperty("SalesDeliveries")]
    public virtual SalesOrder? SalesOrder { get; set; }

    [InverseProperty("SalesDelivery")]
    public virtual ICollection<SalesReturn> SalesReturns { get; set; } = new List<SalesReturn>();
}

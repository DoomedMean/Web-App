using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

namespace JC.Server.Models;

[Table("SalesOrder")]
[Index("SalesOrderNo", Name = "UQ_SalesOrder_SalesOrderNo", IsUnique = true)]
public partial class SalesOrder
{
    [StringLength(20)]
    [Unicode(false)]
    public string SalesOrderNo { get; set; } = null!;

    [StringLength(100)]
    [Unicode(false)]
    public string LocationName { get; set; } = null!;

    [StringLength(255)]
    [Unicode(false)]
    public string CustomerName { get; set; } = null!;

    [Precision(3)]
    public DateTime OrderDate { get; set; }

    [Column(TypeName = "decimal(18, 2)")]
    public decimal TotalAmount { get; set; }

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
    public int SalesOrderID { get; set; }

    public int LocationID { get; set; }

    [StringLength(10)]
    [Unicode(false)]
    public string LocationCode { get; set; } = null!;

    public int CustomerID { get; set; }

    [StringLength(10)]
    [Unicode(false)]
    public string CustomerCode { get; set; } = null!;

    [ForeignKey("CustomerID")]
    [InverseProperty("SalesOrders")]
    public virtual Customer Customer { get; set; } = null!;

    [ForeignKey("LocationID")]
    [InverseProperty("SalesOrders")]
    public virtual Location Location { get; set; } = null!;

    [InverseProperty("SalesOrder")]
    public virtual ICollection<SalesDelivery> SalesDeliveries { get; set; } = new List<SalesDelivery>();

    [InverseProperty("SalesOrder")]
    public virtual ICollection<SalesOrderDetail> SalesOrderDetails { get; set; } = new List<SalesOrderDetail>();
}

using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

namespace JC.Server.Models;

[PrimaryKey("StoreCustomerID", "Status", "ProductID")]
[Table("StoreCart")]
public partial class StoreCart
{
    [Key]
    public int StoreCustomerID { get; set; }

    [StringLength(150)]
    [Unicode(false)]
    public string ProductName { get; set; } = null!;

    [StringLength(30)]
    [Unicode(false)]
    public string UomName { get; set; } = null!;

    public int Qty { get; set; }

    [Column(TypeName = "decimal(18, 2)")]
    public decimal PricePerUom { get; set; }

    [Column(TypeName = "decimal(18, 2)")]
    public decimal TotalPriceItem { get; set; }

    [Key]
    [StringLength(30)]
    [Unicode(false)]
    public string Status { get; set; } = null!;

    [Precision(3)]
    public DateTime CreatedAt { get; set; }

    [Precision(3)]
    public DateTime UpdatedAt { get; set; }

    [Key]
    public int ProductID { get; set; }

    [StringLength(10)]
    [Unicode(false)]
    public string ProductCode { get; set; } = null!;

    public int UomID { get; set; }

    [StringLength(10)]
    [Unicode(false)]
    public string UomCode { get; set; } = null!;

    [ForeignKey("ProductID")]
    [InverseProperty("StoreCarts")]
    public virtual Product Product { get; set; } = null!;

    [ForeignKey("StoreCustomerID")]
    [InverseProperty("StoreCarts")]
    public virtual StoreCustomerAccount StoreCustomer { get; set; } = null!;

    [ForeignKey("UomID")]
    [InverseProperty("StoreCarts")]
    public virtual UoM Uom { get; set; } = null!;
}

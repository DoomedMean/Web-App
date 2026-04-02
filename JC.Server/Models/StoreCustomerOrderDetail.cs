using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

namespace JC.Server.Models;

[Table("StoreCustomerOrderDetail")]
public partial class StoreCustomerOrderDetail
{
    [Key]
    public int StoreCustomerOrderDetailID { get; set; }

    public int StoreCustomerOrderID { get; set; }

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

    [Precision(3)]
    public DateTime UpdatedAt { get; set; }

    public int ProductID { get; set; }

    [StringLength(10)]
    [Unicode(false)]
    public string ProductCode { get; set; } = null!;

    public int UomID { get; set; }

    [StringLength(10)]
    [Unicode(false)]
    public string UomCode { get; set; } = null!;

    [ForeignKey("StoreCustomerOrderID")]
    [InverseProperty("StoreCustomerOrderDetails")]
    public virtual StoreCustomerOrder StoreCustomerOrder { get; set; } = null!;
}

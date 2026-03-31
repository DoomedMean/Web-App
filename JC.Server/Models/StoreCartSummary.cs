using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

namespace JC.Server.Models;

[Table("StoreCartSummary")]
public partial class StoreCartSummary
{
    [Key]
    public int StoreCustomerID { get; set; }

    [Column(TypeName = "decimal(18, 2)")]
    public decimal TotalDiscount { get; set; }

    [Column(TypeName = "decimal(18, 2)")]
    public decimal TotalPrice { get; set; }

    [Column(TypeName = "decimal(18, 2)")]
    public decimal FinalPrice { get; set; }

    [StringLength(30)]
    [Unicode(false)]
    public string? Status { get; set; }

    [Precision(3)]
    public DateTime UpdatedAt { get; set; }

    [ForeignKey("StoreCustomerID")]
    [InverseProperty("StoreCartSummary")]
    public virtual StoreCustomerAccount StoreCustomer { get; set; } = null!;
}

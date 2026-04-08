using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

namespace JC.Server.Models;

[Table("StoreCustomerOrder")]
public partial class StoreCustomerOrder
{
    [StringLength(20)]
    [Unicode(false)]
    public string StoreCustomerOrderNo { get; set; } = null!;

    [StringLength(150)]
    [Unicode(false)]
    public string ReceiverName { get; set; } = null!;

    [Column(TypeName = "decimal(18, 2)")]
    public decimal TotalDiscount { get; set; }

    [Column(TypeName = "decimal(18, 2)")]
    public decimal TotalPrice { get; set; }

    [Column(TypeName = "decimal(18, 2)")]
    public decimal FinalPrice { get; set; }

    [StringLength(255)]
    [Unicode(false)]
    public string Address { get; set; } = null!;

    [StringLength(20)]
    [Unicode(false)]
    public string PhoneNumber { get; set; } = null!;

    [StringLength(30)]
    [Unicode(false)]
    public string PaymentMethod { get; set; } = null!;

    [StringLength(255)]
    [Unicode(false)]
    public string? Note { get; set; }

    [StringLength(30)]
    [Unicode(false)]
    public string Status { get; set; } = null!;

    public bool IsStockDeducted { get; set; }

    [Precision(3)]
    public DateTime CreatedAt { get; set; }

    [Precision(3)]
    public DateTime UpdatedAt { get; set; }

    [Key]
    public int StoreCustomerOrderID { get; set; }

    public int StoreCustomerID { get; set; }

    public int StoreCustomerAddressID { get; set; }

    [ForeignKey("StoreCustomerID")]
    [InverseProperty("StoreCustomerOrders")]
    public virtual StoreCustomerAccount StoreCustomer { get; set; } = null!;

    [ForeignKey("StoreCustomerAddressID")]
    [InverseProperty("StoreCustomerOrders")]
    public virtual StoreCustomerAddress StoreCustomerAddress { get; set; } = null!;

    [InverseProperty("StoreCustomerOrder")]
    public virtual ICollection<StoreCustomerOrderDetail> StoreCustomerOrderDetails { get; set; } = new List<StoreCustomerOrderDetail>();
}

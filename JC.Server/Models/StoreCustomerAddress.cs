using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

namespace JC.Server.Models;

[Table("StoreCustomerAddress")]
public partial class StoreCustomerAddress
{
    [Key]
    public int StoreCustomerAddressID { get; set; }

    public int StoreCustomerID { get; set; }

    [StringLength(255)]
    [Unicode(false)]
    public string Address { get; set; } = null!;

    public bool isActive { get; set; }

    [Precision(3)]
    public DateTime UpdatedAt { get; set; }

    [ForeignKey("StoreCustomerID")]
    [InverseProperty("StoreCustomerAddresses")]
    public virtual StoreCustomerAccount StoreCustomer { get; set; } = null!;

    [InverseProperty("StoreCustomerAddress")]
    public virtual ICollection<StoreCustomerOrder> StoreCustomerOrders { get; set; } = new List<StoreCustomerOrder>();
}

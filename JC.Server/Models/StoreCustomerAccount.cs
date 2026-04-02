using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

namespace JC.Server.Models;

[Table("StoreCustomerAccount")]
public partial class StoreCustomerAccount
{
    [Key]
    public int StoreCustomerID { get; set; }

    public Guid StoreCustomerAccountID { get; set; }

    [StringLength(150)]
    [Unicode(false)]
    public string StoreCustomerAccountName { get; set; } = null!;

    [StringLength(255)]
    [Unicode(false)]
    public string Password { get; set; } = null!;

    public bool Sex { get; set; }

    [StringLength(255)]
    [Unicode(false)]
    public string BirthPlace { get; set; } = null!;

    [Precision(3)]
    public DateTime BirthDate { get; set; }

    [StringLength(30)]
    [Unicode(false)]
    public string Email { get; set; } = null!;

    [StringLength(255)]
    [Unicode(false)]
    public string Address { get; set; } = null!;

    [StringLength(20)]
    [Unicode(false)]
    public string PhoneNumber { get; set; } = null!;

    [StringLength(100)]
    [Unicode(false)]
    public string GoogleID { get; set; } = null!;

    [StringLength(150)]
    [Unicode(false)]
    public string? ImageUrl { get; set; }

    public bool IsActive { get; set; }

    [Precision(3)]
    public DateTime CreatedAt { get; set; }

    [Precision(3)]
    public DateTime UpdatedAt { get; set; }

    [InverseProperty("StoreCustomer")]
    public virtual StoreCartSummary? StoreCartSummary { get; set; }

    [InverseProperty("StoreCustomer")]
    public virtual ICollection<StoreCart> StoreCarts { get; set; } = new List<StoreCart>();

    [InverseProperty("StoreCustomer")]
    public virtual ICollection<StoreCustomerAddress> StoreCustomerAddresses { get; set; } = new List<StoreCustomerAddress>();

    [InverseProperty("StoreCustomer")]
    public virtual ICollection<StoreCustomerOrder> StoreCustomerOrders { get; set; } = new List<StoreCustomerOrder>();

    [InverseProperty("StoreCustomer")]
    public virtual ICollection<StoreRefreshToken> StoreRefreshTokens { get; set; } = new List<StoreRefreshToken>();
}

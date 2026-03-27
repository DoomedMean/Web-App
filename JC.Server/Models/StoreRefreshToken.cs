using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

namespace JC.Server.Models;

[Table("StoreRefreshToken")]
[Index("StoreRefreshTokenID", "StoreCustomerID", Name = "IX_StoreRefreshToken")]
[Index("StoreRefreshTokenID", "Token", Name = "IX_StoreRefreshToken_1")]
public partial class StoreRefreshToken
{
    [Key]
    public int StoreRefreshTokenID { get; set; }

    public int StoreCustomerID { get; set; }

    [StringLength(500)]
    [Unicode(false)]
    public string Token { get; set; } = null!;

    [StringLength(255)]
    [Unicode(false)]
    public string? DeviceId { get; set; }

    [StringLength(255)]
    [Unicode(false)]
    public string? DeviceName { get; set; }

    [StringLength(100)]
    [Unicode(false)]
    public string? IPAddress { get; set; }

    [StringLength(500)]
    [Unicode(false)]
    public string? UserAgent { get; set; }

    [Precision(3)]
    public DateTime ExpiresAt { get; set; }

    [Precision(3)]
    public DateTime CreatedAt { get; set; }

    public bool IsRevoked { get; set; }

    [Precision(3)]
    public DateTime? RevokedAt { get; set; }

    [StringLength(50)]
    [Unicode(false)]
    public string? RevokedReason { get; set; }

    [StringLength(500)]
    [Unicode(false)]
    public string? ReplacedByToken { get; set; }

    [ForeignKey("StoreCustomerID")]
    [InverseProperty("StoreRefreshTokens")]
    public virtual StoreCustomerAccount StoreCustomer { get; set; } = null!;
}

using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

namespace JC.Server.Models;

[Table("RefreshToken")]
[Index("ExpiresAt", Name = "IX_RefreshToken_ExpiresAt")]
[Index("Token", Name = "IX_RefreshToken_Token")]
[Index("UserID", Name = "IX_RefreshToken_UserID")]
public partial class RefreshToken
{
    [Key]
    public int RefreshTokenID { get; set; }

    public int UserID { get; set; }

    [StringLength(500)]
    [Unicode(false)]
    public string Token { get; set; } = null!;

    [Precision(3)]
    public DateTime ExpiresAt { get; set; }

    [Precision(3)]
    public DateTime CreatedAt { get; set; }

    public bool IsRevoked { get; set; }

    [StringLength(50)]
    [Unicode(false)]
    public string? RevokedReason { get; set; }

    [StringLength(100)]
    [Unicode(false)]
    public string? CreatedByIp { get; set; }

    [StringLength(255)]
    [Unicode(false)]
    public string? DeviceId { get; set; }

    [Precision(3)]
    public DateTime? RevokedAt { get; set; }

    [StringLength(100)]
    [Unicode(false)]
    public string? RevokedByIp { get; set; }

    [StringLength(500)]
    [Unicode(false)]
    public string? ReplacedByToken { get; set; }

    [ForeignKey("UserID")]
    [InverseProperty("RefreshTokens")]
    public virtual User User { get; set; } = null!;
}

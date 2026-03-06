using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

namespace JC.Server.Models;

[Table("TransactionReversal")]
[Index("ReversalNo", Name = "IX_TransactionReversal", IsUnique = true)]
public partial class TransactionReversal
{
    [StringLength(20)]
    [Unicode(false)]
    public string ReversalNo { get; set; } = null!;

    [StringLength(20)]
    [Unicode(false)]
    public string ReferenceTransactionNo { get; set; } = null!;

    [StringLength(100)]
    [Unicode(false)]
    public string ReasonName { get; set; } = null!;

    [StringLength(255)]
    [Unicode(false)]
    public string? Description { get; set; }

    [Precision(3)]
    public DateTime CreatedAt { get; set; }

    [StringLength(50)]
    [Unicode(false)]
    public string CreatedBy { get; set; } = null!;

    [Key]
    public int ReversalID { get; set; }

    public int ReferenceTransactionID { get; set; }

    public int ReferenceTransactionTypeID { get; set; }

    public int ReasonID { get; set; }

    [StringLength(10)]
    [Unicode(false)]
    public string ReasonCode { get; set; } = null!;

    [ForeignKey("ReasonID")]
    [InverseProperty("TransactionReversals")]
    public virtual Reason Reason { get; set; } = null!;

    [ForeignKey("ReferenceTransactionTypeID")]
    [InverseProperty("TransactionReversals")]
    public virtual TransactionType ReferenceTransactionType { get; set; } = null!;
}

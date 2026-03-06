using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

namespace JC.Server.Models;

[Table("TransactionType", Schema = "master")]
[Index("TransactionTypeCode", Name = "UQ_TransactionType_TransactionTypeCode", IsUnique = true)]
public partial class TransactionType
{
    [Key]
    public int TransactionTypeID { get; set; }

    [StringLength(10)]
    [Unicode(false)]
    public string TransactionTypeCode { get; set; } = null!;

    [StringLength(30)]
    [Unicode(false)]
    public string TransactionTypeName { get; set; } = null!;

    [StringLength(255)]
    [Unicode(false)]
    public string? Description { get; set; }

    public bool AffectStock { get; set; }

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

    [InverseProperty("DocumentTypeNavigation")]
    public virtual ICollection<DocumentSequence> DocumentSequences { get; set; } = new List<DocumentSequence>();

    [InverseProperty("TransactionType")]
    public virtual ICollection<StockMovement> StockMovements { get; set; } = new List<StockMovement>();

    [InverseProperty("ReferenceTransactionType")]
    public virtual ICollection<TransactionReversal> TransactionReversals { get; set; } = new List<TransactionReversal>();
}

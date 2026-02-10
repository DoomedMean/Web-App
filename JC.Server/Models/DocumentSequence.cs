using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

namespace JC.Server.Models;

[PrimaryKey("DocumentType", "SequenceDate")]
[Table("DocumentSequence")]
public partial class DocumentSequence
{
    [Key]
    [StringLength(10)]
    [Unicode(false)]
    public string DocumentType { get; set; } = null!;

    [Key]
    public DateOnly SequenceDate { get; set; }

    public int LastSequence { get; set; }

    [Precision(3)]
    public DateTime CreatedAt { get; set; }

    [Precision(3)]
    public DateTime UpdatedAt { get; set; }

    [ForeignKey("DocumentType")]
    [InverseProperty("DocumentSequences")]
    public virtual TransactionType DocumentTypeNavigation { get; set; } = null!;
}

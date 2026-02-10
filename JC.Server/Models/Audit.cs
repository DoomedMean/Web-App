using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

namespace JC.Server.Models;

[Table("Audit")]
public partial class Audit
{
    [Key]
    public long AuditID { get; set; }

    [StringLength(10)]
    [Unicode(false)]
    public string DocumentType { get; set; } = null!;

    [StringLength(20)]
    [Unicode(false)]
    public string? DocumentNo { get; set; }

    public int? SequenceNumber { get; set; }

    [Precision(3)]
    public DateTime AttemptDate { get; set; }

    [StringLength(50)]
    [Unicode(false)]
    public string AttemptBy { get; set; } = null!;

    public bool IsSuccess { get; set; }

    [StringLength(20)]
    [Unicode(false)]
    public string? ErrorCode { get; set; }

    public string? ErrorMessage { get; set; }

    public string? RequestData { get; set; }

    public int? DurationMs { get; set; }
}

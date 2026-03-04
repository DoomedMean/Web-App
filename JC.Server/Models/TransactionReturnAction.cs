using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

namespace JC.Server.Models;

[Table("TransactionReturnAction", Schema = "master")]
public partial class TransactionReturnAction
{
    [Key]
    public int TransactionReturnActionID { get; set; }

    [StringLength(10)]
    [Unicode(false)]
    public string TransactionReturnActionCode { get; set; } = null!;

    [StringLength(50)]
    [Unicode(false)]
    public string TransactionReturnActionName { get; set; } = null!;

    [StringLength(255)]
    [Unicode(false)]
    public string? Description { get; set; }

    public bool isActive { get; set; }

    [Precision(3)]
    public DateTime UpdatedAt { get; set; }

    [StringLength(50)]
    [Unicode(false)]
    public string UpdatedBy { get; set; } = null!;
}

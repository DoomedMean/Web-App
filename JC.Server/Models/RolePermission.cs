using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

namespace JC.Server.Models;

[PrimaryKey("RoleID", "Module")]
[Table("RolePermission")]
public partial class RolePermission
{
    [Key]
    public int RoleID { get; set; }

    [Key]
    [StringLength(50)]
    [Unicode(false)]
    public string Module { get; set; } = null!;

    public bool View { get; set; }

    public bool Add { get; set; }

    public bool Update { get; set; }

    [Precision(3)]
    public DateTime UpdatedAt { get; set; }

    [StringLength(50)]
    [Unicode(false)]
    public string UpdatedBy { get; set; } = null!;

    [ForeignKey("RoleID")]
    [InverseProperty("RolePermissions")]
    public virtual Role Role { get; set; } = null!;
}

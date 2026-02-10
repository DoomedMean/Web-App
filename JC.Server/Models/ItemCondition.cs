using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

namespace JC.Server.Models;

[Table("ItemCondition", Schema = "master")]
[Index("ItemConditionCode", Name = "UQ_ItemCondition_ItemConditionCode", IsUnique = true)]
public partial class ItemCondition
{
    [Key]
    public int ItemConditionID { get; set; }

    [StringLength(10)]
    [Unicode(false)]
    public string ItemConditionCode { get; set; } = null!;

    [StringLength(100)]
    [Unicode(false)]
    public string ItemConditionName { get; set; } = null!;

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

using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

namespace JC.Server.Models;

[Table("StockAdjustment")]
[Index("StockAdjustmentNo", Name = "UQ_StockAdjustment_StockAdjustmentNo", IsUnique = true)]
public partial class StockAdjustment
{
    [Key]
    public int StockAdjustmentID { get; set; }

    [StringLength(20)]
    [Unicode(false)]
    public string StockAdjustmentNo { get; set; } = null!;

    [StringLength(100)]
    [Unicode(false)]
    public string LocationName { get; set; } = null!;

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

    public int LocationID { get; set; }

    [StringLength(10)]
    [Unicode(false)]
    public string LocationCode { get; set; } = null!;

    public int ReasonID { get; set; }

    [StringLength(10)]
    [Unicode(false)]
    public string ReasonCode { get; set; } = null!;

    [ForeignKey("LocationID")]
    [InverseProperty("StockAdjustments")]
    public virtual Location Location { get; set; } = null!;

    [ForeignKey("ReasonID")]
    [InverseProperty("StockAdjustments")]
    public virtual Reason Reason { get; set; } = null!;

    [InverseProperty("StockAdjustment")]
    public virtual ICollection<StockAdjustmentDetail> StockAdjustmentDetails { get; set; } = new List<StockAdjustmentDetail>();
}

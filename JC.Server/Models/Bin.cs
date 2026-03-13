using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

namespace JC.Server.Models;

[Table("Bin", Schema = "master")]
[Index("BinName", "LocationID", Name = "IX_Bin_1", IsUnique = true)]
public partial class Bin
{
    [Key]
    public int BinID { get; set; }

    public int LocationID { get; set; }

    [StringLength(50)]
    [Unicode(false)]
    public string BinName { get; set; } = null!;

    [StringLength(255)]
    [Unicode(false)]
    public string? Description { get; set; }

    public bool isActive { get; set; }

    [Precision(3)]
    public DateTime UpdatedAt { get; set; }

    [StringLength(50)]
    [Unicode(false)]
    public string UpdatedBy { get; set; } = null!;

    [ForeignKey("LocationID")]
    [InverseProperty("Bins")]
    public virtual Location Location { get; set; } = null!;

    [InverseProperty("Bin")]
    public virtual ICollection<StockPlacement> StockPlacements { get; set; } = new List<StockPlacement>();
}

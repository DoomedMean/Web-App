using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

namespace JC.Server.Models;

[Table("StockOpname")]
[Index("StockOpnameNo", Name = "IX_StockOpname", IsUnique = true)]
public partial class StockOpname
{
    [Key]
    public int StockOpnameID { get; set; }

    [StringLength(20)]
    [Unicode(false)]
    public string StockOpnameNo { get; set; } = null!;

    [StringLength(100)]
    [Unicode(false)]
    public string LocationName { get; set; } = null!;

    [StringLength(20)]
    [Unicode(false)]
    public string? Status { get; set; }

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

    public int LocationID { get; set; }

    [StringLength(10)]
    [Unicode(false)]
    public string LocationCode { get; set; } = null!;

    [ForeignKey("LocationID")]
    [InverseProperty("StockOpnames")]
    public virtual Location Location { get; set; } = null!;

    [InverseProperty("StockOpname")]
    public virtual ICollection<StockOpnameDetail> StockOpnameDetails { get; set; } = new List<StockOpnameDetail>();
}

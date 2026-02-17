using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

namespace JC.Server.Models;

[Table("ProductUoM")]
[Index("ProductID", "UomID", Name = "IX_ProductUoM", IsUnique = true)]
public partial class ProductUoM
{
    [Key]
    public int ProductUomID { get; set; }

    public int ProductID { get; set; }

    public int UomID { get; set; }

    [Column(TypeName = "decimal(18, 6)")]
    public decimal ConversionFactor { get; set; }

    [Column(TypeName = "decimal(18, 2)")]
    public decimal purchase_price { get; set; }

    [Column(TypeName = "decimal(18, 2)")]
    public decimal selling_price { get; set; }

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

    [ForeignKey("ProductID")]
    [InverseProperty("ProductUoMs")]
    public virtual Product Product { get; set; } = null!;

    [ForeignKey("UomID")]
    [InverseProperty("ProductUoMs")]
    public virtual UoM Uom { get; set; } = null!;
}

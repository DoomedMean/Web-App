using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

namespace JC.Server.Models;

[Table("ProductImage")]
[Index("ImageUrl", Name = "IX_ProductImage", IsUnique = true)]
public partial class ProductImage
{
    [Key]
    public int ProductImageID { get; set; }

    public int ProductID { get; set; }

    [StringLength(150)]
    [Unicode(false)]
    public string ImageUrl { get; set; } = null!;

    public bool isPrimary { get; set; }

    [Precision(3)]
    public DateTime UpdatedAt { get; set; }

    [StringLength(50)]
    [Unicode(false)]
    public string UpdatedBy { get; set; } = null!;

    [ForeignKey("ProductID")]
    [InverseProperty("ProductImages")]
    public virtual Product Product { get; set; } = null!;
}

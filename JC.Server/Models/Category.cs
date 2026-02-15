using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

namespace JC.Server.Models;

[Table("Category", Schema = "master")]
[Index("CategoryCode", Name = "UQ_Category_CategoryCode", IsUnique = true)]
public partial class Category
{
    [Key]
    public int CategoryID { get; set; }

    [StringLength(10)]
    [Unicode(false)]
    public string CategoryCode { get; set; } = null!;

    [StringLength(100)]
    [Unicode(false)]
    public string CategoryName { get; set; } = null!;

    [StringLength(255)]
    [Unicode(false)]
    public string? Description { get; set; }

    public bool isActive { get; set; }

    [Precision(3)]
    public DateTime UpdatedAt { get; set; }

    [StringLength(50)]
    [Unicode(false)]
    public string UpdatedBy { get; set; } = null!;

    [InverseProperty("Category")]
    public virtual ICollection<Product> Products { get; set; } = new List<Product>();
}

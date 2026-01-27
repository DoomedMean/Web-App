using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

namespace JC.Server.Models;

[Table("Product", Schema = "master")]
public partial class Product
{
    [Key]
    public int ProductID { get; set; }

    [StringLength(150)]
    [Unicode(false)]
    public string ProductName { get; set; } = null!;

    [Column(TypeName = "decimal(18, 2)")]
    public decimal purchase_price { get; set; }

    [Column(TypeName = "decimal(18, 2)")]
    public decimal selling_price { get; set; }

    [StringLength(255)]
    [Unicode(false)]
    public string? Description { get; set; }

    [StringLength(50)]
    [Unicode(false)]
    public string? Barcode { get; set; }

    public bool isActive { get; set; }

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

    [InverseProperty("Product")]
    public virtual Product_Stock? Product_Stock { get; set; }

    [InverseProperty("Product")]
    public virtual ICollection<Stock_Movement> Stock_Movement { get; set; } = new List<Stock_Movement>();
}

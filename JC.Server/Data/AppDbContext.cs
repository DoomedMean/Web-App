using System;
using System.Collections.Generic;
using JC.Server.Models;
using Microsoft.EntityFrameworkCore;

namespace JC.Server.Data;

public partial class AppDbContext : DbContext
{
    public AppDbContext()
    {
    }

    public AppDbContext(DbContextOptions<AppDbContext> options)
        : base(options)
    {
    }

    public virtual DbSet<Product> Product { get; set; }

    public virtual DbSet<Product_Stock> Product_Stock { get; set; }

    public virtual DbSet<Role> Role { get; set; }

    public virtual DbSet<Stock_Movement> Stock_Movement { get; set; }

    public virtual DbSet<User> User { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Product>(entity =>
        {
            entity.Property(e => e.CreatedAt).HasDefaultValueSql("(sysdatetime())", "DF_Product_CreatedAt");
            entity.Property(e => e.isActive).HasDefaultValue(true, "DF_Product_isActive");
        });

        modelBuilder.Entity<Product_Stock>(entity =>
        {
            entity.Property(e => e.ProductID).ValueGeneratedNever();
            entity.Property(e => e.UpdatedAt).HasDefaultValueSql("(sysdatetime())", "DF_Product_Stock_UpdatedAt");

            entity.HasOne(d => d.Product).WithOne(p => p.Product_Stock)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_Product_Stock_Product");
        });

        modelBuilder.Entity<Role>(entity =>
        {
            entity.Property(e => e.CreatedAt).HasDefaultValueSql("(sysdatetime())", "DF_Role_CreatedAt");
            entity.Property(e => e.isActive).HasDefaultValue(true, "DF_Role_isActive");
        });

        modelBuilder.Entity<Stock_Movement>(entity =>
        {
            entity.Property(e => e.MovementID).ValueGeneratedNever();
            entity.Property(e => e.CreatedAt).HasDefaultValueSql("(sysdatetime())", "DF_Stock_Movement_CreatedAt");

            entity.HasOne(d => d.Product).WithMany(p => p.Stock_Movement)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_Stock_Movement_Product");
        });

        modelBuilder.Entity<User>(entity =>
        {
            entity.Property(e => e.UserID).ValueGeneratedNever();
            entity.Property(e => e.CreatedAt).HasDefaultValueSql("(sysdatetime())", "DF_User_CreatedAt");
            entity.Property(e => e.isActive).HasDefaultValue(true, "DF_User_isActive");

            entity.HasOne(d => d.Role).WithMany(p => p.User)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_User_Role");
        });

        OnModelCreatingPartial(modelBuilder);
    }

    partial void OnModelCreatingPartial(ModelBuilder modelBuilder);
}

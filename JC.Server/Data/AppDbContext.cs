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

    public virtual DbSet<Audit> Audits { get; set; }

    public virtual DbSet<Category> Categories { get; set; }

    public virtual DbSet<Customer> Customers { get; set; }

    public virtual DbSet<DocumentSequence> DocumentSequences { get; set; }

    public virtual DbSet<ItemCondition> ItemConditions { get; set; }

    public virtual DbSet<Location> Locations { get; set; }

    public virtual DbSet<Product> Products { get; set; }

    public virtual DbSet<ProductStock> ProductStocks { get; set; }

    public virtual DbSet<ProductUoM> ProductUoMs { get; set; }

    public virtual DbSet<PurchaseOrder> PurchaseOrders { get; set; }

    public virtual DbSet<PurchaseOrderDetail> PurchaseOrderDetails { get; set; }

    public virtual DbSet<PurchaseOrderType> PurchaseOrderTypes { get; set; }

    public virtual DbSet<PurchaseReceipt> PurchaseReceipts { get; set; }

    public virtual DbSet<PurchaseReceiptDetail> PurchaseReceiptDetails { get; set; }

    public virtual DbSet<PurchaseReturn> PurchaseReturns { get; set; }

    public virtual DbSet<PurchaseReturnDetail> PurchaseReturnDetails { get; set; }

    public virtual DbSet<Reason> Reasons { get; set; }

    public virtual DbSet<RefreshToken> RefreshTokens { get; set; }

    public virtual DbSet<Role> Roles { get; set; }

    public virtual DbSet<Sale> Sales { get; set; }

    public virtual DbSet<SalesDetail> SalesDetails { get; set; }

    public virtual DbSet<SalesReturn> SalesReturns { get; set; }

    public virtual DbSet<SalesReturnDetail> SalesReturnDetails { get; set; }

    public virtual DbSet<StockAdjustment> StockAdjustments { get; set; }

    public virtual DbSet<StockAdjustmentDetail> StockAdjustmentDetails { get; set; }

    public virtual DbSet<StockMovement> StockMovements { get; set; }

    public virtual DbSet<Supplier> Suppliers { get; set; }

    public virtual DbSet<SupplierInvoice> SupplierInvoices { get; set; }

    public virtual DbSet<SupplierInvoiceDetail> SupplierInvoiceDetails { get; set; }

    public virtual DbSet<TransactionLine> TransactionLines { get; set; }

    public virtual DbSet<TransactionType> TransactionTypes { get; set; }

    public virtual DbSet<UoM> UoMs { get; set; }

    public virtual DbSet<User> Users { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Audit>(entity =>
        {
            entity.HasKey(e => e.AuditID).HasName("PK__Audit__A17F23B800C88997");

            entity.Property(e => e.AttemptDate).HasDefaultValueSql("(sysdatetime())");
        });

        modelBuilder.Entity<Category>(entity =>
        {
            entity.Property(e => e.UpdatedAt).HasDefaultValueSql("(sysdatetime())", "DF_Table_1_UpdateAt");
            entity.Property(e => e.isActive).HasDefaultValue(true, "DF_Category_isActive");
        });

        modelBuilder.Entity<Customer>(entity =>
        {
            entity.Property(e => e.CreatedAt).HasDefaultValueSql("(sysdatetime())", "DF_Customer_CreatedAt");
            entity.Property(e => e.UpdatedAt).HasDefaultValueSql("(sysdatetime())", "DF_Customer_UpdatedAt");
            entity.Property(e => e.isActive).HasDefaultValue(true, "DF_Customer_isActive");
        });

        modelBuilder.Entity<DocumentSequence>(entity =>
        {
            entity.Property(e => e.CreatedAt).HasDefaultValueSql("(sysdatetime())");
            entity.Property(e => e.UpdatedAt).HasDefaultValueSql("(sysdatetime())");

            entity.HasOne(d => d.DocumentTypeNavigation).WithMany(p => p.DocumentSequences)
                .HasPrincipalKey(p => p.TransactionTypeCode)
                .HasForeignKey(d => d.DocumentType)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_DocumentSequence_TransactionType");
        });

        modelBuilder.Entity<ItemCondition>(entity =>
        {
            entity.Property(e => e.UpdatedAt).HasDefaultValueSql("(sysdatetime())", "DF_ItemCondition_UpdatedAt");
            entity.Property(e => e.isActive).HasDefaultValue(true, "DF_ItemCondition_isActive");
        });

        modelBuilder.Entity<Location>(entity =>
        {
            entity.Property(e => e.CreatedAt).HasDefaultValueSql("(sysdatetime())", "DF_Location_CreatedAt");
            entity.Property(e => e.UpdatedAt).HasDefaultValueSql("(sysdatetime())", "DF_Location_UpdatedAt");
            entity.Property(e => e.isActive).HasDefaultValue(true, "DF_Location_isActive");
        });

        modelBuilder.Entity<Product>(entity =>
        {
            entity.Property(e => e.CreatedAt).HasDefaultValueSql("(sysdatetime())", "DF_Product_CreatedAt");
            entity.Property(e => e.UpdatedAt).HasDefaultValueSql("(sysdatetime())", "DF_Product_UpdatedAt");
            entity.Property(e => e.isActive).HasDefaultValue(true, "DF_Product_isActive");

            entity.HasOne(d => d.BaseUom).WithMany(p => p.Products)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_Product_UoM");

            entity.HasOne(d => d.Category).WithMany(p => p.Products)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_Product_Category");
        });

        modelBuilder.Entity<ProductStock>(entity =>
        {
            entity.Property(e => e.UpdatedAt).HasDefaultValueSql("(sysdatetime())", "DF_Product_Stock_UpdatedAt");

            entity.HasOne(d => d.Location).WithMany()
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_Product_Stock_Location");

            entity.HasOne(d => d.Product).WithMany()
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_Product_Stock_Product");
        });

        modelBuilder.Entity<ProductUoM>(entity =>
        {
            entity.Property(e => e.ConversionFactor).HasDefaultValue(1m, "DF_ProductUoM_ConversionFactor");
            entity.Property(e => e.CreatedAt).HasDefaultValueSql("(sysdatetime())", "DF_ProductUoM_CreatedAt");
            entity.Property(e => e.UpdatedAt).HasDefaultValueSql("(sysdatetime())", "DF_ProductUoM_UpdatedAt");

            entity.HasOne(d => d.Product).WithMany(p => p.ProductUoMs)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_ProductUoM_Product");

            entity.HasOne(d => d.Uom).WithMany(p => p.ProductUoMs)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_ProductUoM_UoM");
        });

        modelBuilder.Entity<PurchaseOrder>(entity =>
        {
            entity.Property(e => e.CreatedAt).HasDefaultValueSql("(sysdatetime())", "DF_PurchaseOrder_CreatedAt");
            entity.Property(e => e.OrderDate).HasDefaultValueSql("(sysdatetime())", "DF_PurchaseOrder_OrderDate");
            entity.Property(e => e.UpdatedAt).HasDefaultValueSql("(sysdatetime())", "DF_PurchaseOrder_UpdatedAt");

            entity.HasOne(d => d.PurchaseOrderType).WithMany(p => p.PurchaseOrders)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_PurchaseOrder_PurchaseOrderType");

            entity.HasOne(d => d.Supplier).WithMany(p => p.PurchaseOrders)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_PurchaseOrder_Supplier");
        });

        modelBuilder.Entity<PurchaseOrderDetail>(entity =>
        {
            entity.Property(e => e.ConversionFactor).HasDefaultValue(1m, "DF_PurchaseOrderDetail_ConversionFactor");

            entity.HasOne(d => d.Product).WithMany(p => p.PurchaseOrderDetails)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_PurchaseOrderDetail_Product");

            entity.HasOne(d => d.PurchaseOrder).WithMany(p => p.PurchaseOrderDetails)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_PurchaseOrderDetail_PurchaseOrder");

            entity.HasOne(d => d.UoMOrder).WithMany(p => p.PurchaseOrderDetails)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_PurchaseOrderDetail_UoM");
        });

        modelBuilder.Entity<PurchaseOrderType>(entity =>
        {
            entity.HasKey(e => e.PurchaseOrderTypeID).HasName("PK__Purchase__56C0CCC091EA919E");

            entity.Property(e => e.UpdatedAt).HasDefaultValueSql("(getdate())");
            entity.Property(e => e.isActive).HasDefaultValue(true);
        });

        modelBuilder.Entity<PurchaseReceipt>(entity =>
        {
            entity.Property(e => e.CreatedAt).HasDefaultValueSql("(sysdatetime())", "DF_Purchase_CreatedAt");
            entity.Property(e => e.ReceiptDate).HasDefaultValueSql("(sysdatetime())", "DF_PurchaseReceipt_ReceiptDate");
            entity.Property(e => e.UpdatedAt).HasDefaultValueSql("(sysdatetime())", "DF_Purchase_UpdatedAt");

            entity.HasOne(d => d.Location).WithMany(p => p.PurchaseReceipts)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_PurchaseReceipt_Location");

            entity.HasOne(d => d.PurchaseOrder).WithMany(p => p.PurchaseReceipts)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_PurchaseReceipt_PurchaseOrder");

            entity.HasOne(d => d.Supplier).WithMany(p => p.PurchaseReceipts)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_PurchaseReceipt_Supplier");
        });

        modelBuilder.Entity<PurchaseReceiptDetail>(entity =>
        {
            entity.Property(e => e.ConversionFactor).HasDefaultValue(1m, "DF_PurchaseReceiptDetail_ConversionFactor");

            entity.HasOne(d => d.Movement).WithMany(p => p.PurchaseReceiptDetails).HasConstraintName("FK_PurchaseReceiptDetail_StockMovement");

            entity.HasOne(d => d.Product).WithMany(p => p.PurchaseReceiptDetails)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_PurchaseReceiptDetail_Product");

            entity.HasOne(d => d.PurchaseReceipt).WithMany(p => p.PurchaseReceiptDetails)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_PurchaseReceiptDetail_PurchaseReceipt");

            entity.HasOne(d => d.UoMReceipt).WithMany(p => p.PurchaseReceiptDetails)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_PurchaseReceiptDetail_UoM");
        });

        modelBuilder.Entity<PurchaseReturn>(entity =>
        {
            entity.Property(e => e.CreatedAt).HasDefaultValueSql("(sysdatetime())", "DF_PurchaseReturn_CreatedAt");
            entity.Property(e => e.ReturnDate).HasDefaultValueSql("(sysdatetime())", "DF_PurchaseReturn_ReturnDate");
            entity.Property(e => e.UpdatedAt).HasDefaultValueSql("(sysdatetime())", "DF_PurchaseReturn_UpdatedAt");

            entity.HasOne(d => d.Location).WithMany(p => p.PurchaseReturns)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_PurchaseReturn_Location");

            entity.HasOne(d => d.PurchaseReceipt).WithMany(p => p.PurchaseReturns)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_PurchaseReturn_PurchaseReceipt");

            entity.HasOne(d => d.Reason).WithMany(p => p.PurchaseReturns)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_PurchaseReturn_Reason");

            entity.HasOne(d => d.Supplier).WithMany(p => p.PurchaseReturns)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_PurchaseReturn_Supplier");
        });

        modelBuilder.Entity<PurchaseReturnDetail>(entity =>
        {
            entity.Property(e => e.PurchaseReturnDetailID).ValueGeneratedOnAdd();

            entity.HasOne(d => d.Product).WithMany(p => p.PurchaseReturnDetails)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_PurchaseReturnDetail_Product");

            entity.HasOne(d => d.PurchaseReturnDetailNavigation).WithOne(p => p.PurchaseReturnDetail)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_PurchaseReturnDetail_StockMovement");

            entity.HasOne(d => d.PurchaseReturn).WithMany(p => p.PurchaseReturnDetails)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_PurchaseReturnDetail_PurchaseReturn");

            entity.HasOne(d => d.UoMReturn).WithMany(p => p.PurchaseReturnDetails)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_PurchaseReturnDetail_UoM");
        });

        modelBuilder.Entity<Reason>(entity =>
        {
            entity.Property(e => e.UpdatedAt).HasDefaultValueSql("(sysdatetime())", "DF_Reason_UpdatedAt");
            entity.Property(e => e.isActive).HasDefaultValue(true, "DF_Reason_isActive");
        });

        modelBuilder.Entity<RefreshToken>(entity =>
        {
            entity.HasOne(d => d.User).WithMany(p => p.RefreshTokens).HasConstraintName("FK_RefreshToken_User");
        });

        modelBuilder.Entity<Role>(entity =>
        {
            entity.Property(e => e.CreatedAt).HasDefaultValueSql("(sysdatetime())", "DF_Role_CreatedAt");
            entity.Property(e => e.UpdatedAt).HasDefaultValueSql("(sysdatetime())", "DF_Role_UpdatedAt");
            entity.Property(e => e.isActive).HasDefaultValue(true, "DF_Role_isActive");
        });

        modelBuilder.Entity<Sale>(entity =>
        {
            entity.Property(e => e.CreatedAt).HasDefaultValueSql("(sysdatetime())", "DF_Sales_CreatedAt");
            entity.Property(e => e.UpdatedAt).HasDefaultValueSql("(sysdatetime())", "DF_Sales_UpdatedAt");

            entity.HasOne(d => d.Customer).WithMany(p => p.Sales).HasConstraintName("FK_Sales_Customer");

            entity.HasOne(d => d.Location).WithMany(p => p.Sales)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_Sales_Location");
        });

        modelBuilder.Entity<SalesDetail>(entity =>
        {
            entity.HasOne(d => d.Product).WithMany(p => p.SalesDetails)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_SalesDetail_Product");

            entity.HasOne(d => d.Sales).WithMany(p => p.SalesDetails)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_SalesDetail_Sales");
        });

        modelBuilder.Entity<SalesReturn>(entity =>
        {
            entity.Property(e => e.CreatedAt).HasDefaultValueSql("(sysdatetime())", "DF_SalesReturn_CreatedAt");

            entity.HasOne(d => d.Customer).WithMany(p => p.SalesReturns).HasConstraintName("FK_SalesReturn_Customer");

            entity.HasOne(d => d.Location).WithMany(p => p.SalesReturns)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_SalesReturn_Location");

            entity.HasOne(d => d.Reason).WithMany(p => p.SalesReturns)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_SalesReturn_Reason");

            entity.HasOne(d => d.Sales).WithMany(p => p.SalesReturns).HasConstraintName("FK_SalesReturn_Sales");
        });

        modelBuilder.Entity<SalesReturnDetail>(entity =>
        {
            entity.HasOne(d => d.Product).WithMany(p => p.SalesReturnDetails)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_SalesReturnDetail_Product");

            entity.HasOne(d => d.SalesReturn).WithMany(p => p.SalesReturnDetails)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_SalesReturnDetail_SalesReturn");
        });

        modelBuilder.Entity<StockAdjustment>(entity =>
        {
            entity.Property(e => e.CreatedAt).HasDefaultValueSql("(sysdatetime())", "DF_StockAdjustment_CreatedAt");

            entity.HasOne(d => d.Location).WithMany(p => p.StockAdjustments)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_StockAdjustment_Location");

            entity.HasOne(d => d.Reason).WithMany(p => p.StockAdjustments)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_StockAdjustment_Reason");
        });

        modelBuilder.Entity<StockAdjustmentDetail>(entity =>
        {
            entity.HasOne(d => d.Product).WithMany(p => p.StockAdjustmentDetails)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_StockAdjustmentDetail_Product");

            entity.HasOne(d => d.StockAdjustment).WithMany(p => p.StockAdjustmentDetails)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_StockAdjustmentDetail_StockAdjustment");
        });

        modelBuilder.Entity<StockMovement>(entity =>
        {
            entity.HasKey(e => e.MovementID).HasName("PK_Stock_Movement");

            entity.Property(e => e.CreatedAt).HasDefaultValueSql("(sysdatetime())", "DF_Stock_Movement_CreatedAt");

            entity.HasOne(d => d.Location).WithMany(p => p.StockMovements)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_StockMovement_Location");

            entity.HasOne(d => d.Product).WithMany(p => p.StockMovements)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_Stock_Movement_Product");

            entity.HasOne(d => d.TransactionType).WithMany(p => p.StockMovements)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_StockMovement_TransactionType");
        });

        modelBuilder.Entity<Supplier>(entity =>
        {
            entity.Property(e => e.CreatedAt).HasDefaultValueSql("(sysdatetime())", "DF_Supplier_CreatedAt");
            entity.Property(e => e.UpdatedAt).HasDefaultValueSql("(sysdatetime())", "DF_Supplier_UpdatedAt");
            entity.Property(e => e.isActive).HasDefaultValue(true, "DF_Supplier_isActive");
        });

        modelBuilder.Entity<SupplierInvoice>(entity =>
        {
            entity.Property(e => e.CreatedAt).HasDefaultValueSql("(sysdatetime())", "DF_SupplierInvoice_CreatedAt");
            entity.Property(e => e.Currency).HasDefaultValue("IDR", "DF_SupplierInvoice_Currency");
            entity.Property(e => e.DueDate).HasDefaultValueSql("(sysdatetime())", "DF_SupplierInvoice_DueDate");
            entity.Property(e => e.InvoiceDate).HasDefaultValueSql("(sysdatetime())", "DF_SupplierInvoice_InvoiceDate");

            entity.HasOne(d => d.PurchaseOrder).WithMany(p => p.SupplierInvoices)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_SupplierInvoice_PurchaseOrder");

            entity.HasOne(d => d.Supplier).WithMany(p => p.SupplierInvoices)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_SupplierInvoice_Supplier");
        });

        modelBuilder.Entity<SupplierInvoiceDetail>(entity =>
        {
            entity.HasOne(d => d.Invoice).WithMany(p => p.SupplierInvoiceDetails)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_SupplierInvoiceDetail_SupplierInvoice");

            entity.HasOne(d => d.Product).WithMany(p => p.SupplierInvoiceDetails)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_SupplierInvoiceDetail_Product");
        });

        modelBuilder.Entity<TransactionLine>(entity =>
        {
            entity.Property(e => e.Amount).HasComputedColumnSql("([QtyInput]*[UnitPrice])", true);
            entity.Property(e => e.CreatedAt).HasDefaultValueSql("(sysdatetime())", "DF_TransactionLine_CreatedAt");
        });

        modelBuilder.Entity<TransactionType>(entity =>
        {
            entity.Property(e => e.CreatedAt).HasDefaultValueSql("(sysdatetime())", "DF_TransactionType_CreatedAt");
            entity.Property(e => e.UpdatedAt).HasDefaultValueSql("(sysdatetime())", "DF_TransactionType_UpdatedAt");
        });

        modelBuilder.Entity<UoM>(entity =>
        {
            entity.Property(e => e.CreatedAt).HasDefaultValueSql("(sysdatetime())", "DF_UoM_CreatedAt");
            entity.Property(e => e.UpdatedAt).HasDefaultValueSql("(sysdatetime())", "DF_UoM_UpdatedAt");
            entity.Property(e => e.isActive).HasDefaultValue(true, "DF_UoM_isActive");
        });

        modelBuilder.Entity<User>(entity =>
        {
            entity.Property(e => e.CreatedAt).HasDefaultValueSql("(sysdatetime())", "DF_User_CreatedAt");
            entity.Property(e => e.UpdatedAt).HasDefaultValueSql("(sysdatetime())", "DF_User_UpdatedAt");
            entity.Property(e => e.isActive).HasDefaultValue(true, "DF_User_isActive");

            entity.HasOne(d => d.Role).WithMany(p => p.Users)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_User_Role");
        });

        OnModelCreatingPartial(modelBuilder);
    }

    partial void OnModelCreatingPartial(ModelBuilder modelBuilder);
}

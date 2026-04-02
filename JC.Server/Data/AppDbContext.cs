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

    public virtual DbSet<Bin> Bins { get; set; }

    public virtual DbSet<Category> Categories { get; set; }

    public virtual DbSet<Customer> Customers { get; set; }

    public virtual DbSet<DocumentSequence> DocumentSequences { get; set; }

    public virtual DbSet<InvoiceCustomer> InvoiceCustomers { get; set; }

    public virtual DbSet<InvoiceCustomerDetail> InvoiceCustomerDetails { get; set; }

    public virtual DbSet<InvoiceSupplier> InvoiceSuppliers { get; set; }

    public virtual DbSet<InvoiceSupplierDetail> InvoiceSupplierDetails { get; set; }

    public virtual DbSet<Location> Locations { get; set; }

    public virtual DbSet<Product> Products { get; set; }

    public virtual DbSet<ProductImage> ProductImages { get; set; }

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

    public virtual DbSet<ReturnType> ReturnTypes { get; set; }

    public virtual DbSet<Role> Roles { get; set; }

    public virtual DbSet<RolePermission> RolePermissions { get; set; }

    public virtual DbSet<SalesDelivery> SalesDeliveries { get; set; }

    public virtual DbSet<SalesDeliveryDetail> SalesDeliveryDetails { get; set; }

    public virtual DbSet<SalesOrder> SalesOrders { get; set; }

    public virtual DbSet<SalesOrderDetail> SalesOrderDetails { get; set; }

    public virtual DbSet<SalesReturn> SalesReturns { get; set; }

    public virtual DbSet<SalesReturnDetail> SalesReturnDetails { get; set; }

    public virtual DbSet<StockAdjustment> StockAdjustments { get; set; }

    public virtual DbSet<StockAdjustmentDetail> StockAdjustmentDetails { get; set; }

    public virtual DbSet<StockMovement> StockMovements { get; set; }

    public virtual DbSet<StockOpname> StockOpnames { get; set; }

    public virtual DbSet<StockOpnameDetail> StockOpnameDetails { get; set; }

    public virtual DbSet<StockPlacement> StockPlacements { get; set; }

    public virtual DbSet<StoreCart> StoreCarts { get; set; }

    public virtual DbSet<StoreCartSummary> StoreCartSummaries { get; set; }

    public virtual DbSet<StoreCustomerAccount> StoreCustomerAccounts { get; set; }

    public virtual DbSet<StoreCustomerAddress> StoreCustomerAddresses { get; set; }

    public virtual DbSet<StoreCustomerOrder> StoreCustomerOrders { get; set; }

    public virtual DbSet<StoreCustomerOrderDetail> StoreCustomerOrderDetails { get; set; }

    public virtual DbSet<StoreRefreshToken> StoreRefreshTokens { get; set; }

    public virtual DbSet<Supplier> Suppliers { get; set; }

    public virtual DbSet<TransactionType> TransactionTypes { get; set; }

    public virtual DbSet<UoM> UoMs { get; set; }

    public virtual DbSet<User> Users { get; set; }

    public virtual DbSet<VoidTransaction> VoidTransactions { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Audit>(entity =>
        {
            entity.HasKey(e => e.AuditID).HasName("PK__Audit__A17F23B800C88997");

            entity.Property(e => e.AttemptDate).HasDefaultValueSql("(sysdatetime())");
        });

        modelBuilder.Entity<Bin>(entity =>
        {
            entity.Property(e => e.UpdatedAt).HasDefaultValueSql("(sysdatetime())", "DF_Bin_UpdatedAt");
            entity.Property(e => e.isActive).HasDefaultValue(true, "DF_Bin_isActive");

            entity.HasOne(d => d.Location).WithMany(p => p.Bins)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_Bin_Location");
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
            entity.Property(e => e.CreatedAt).HasDefaultValueSql("(sysdatetime())", "DF__DocumentS__Creat__3429BB53");
            entity.Property(e => e.UpdatedAt).HasDefaultValueSql("(sysdatetime())", "DF__DocumentS__Updat__351DDF8C");

            entity.HasOne(d => d.DocumentTypeNavigation).WithMany(p => p.DocumentSequences)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_DocumentSequence_TransactionType");
        });

        modelBuilder.Entity<InvoiceCustomer>(entity =>
        {
            entity.Property(e => e.CreatedAt).HasDefaultValueSql("(sysdatetime())", "DF_InvoiceCustomer_CreatedAt");
            entity.Property(e => e.InvoiceDate).HasDefaultValueSql("(sysdatetime())", "DF_InvoiceCustomer_InvoiceDate");
            entity.Property(e => e.Status).HasDefaultValue("Draft", "DF_InvoiceCustomer_Status");
            entity.Property(e => e.UpdatedAt).HasDefaultValueSql("(sysdatetime())", "DF_InvoiceCustomer_UpdatedAt");

            entity.HasOne(d => d.Customer).WithMany(p => p.InvoiceCustomers)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_InvoiceCustomer_Customer");

            entity.HasOne(d => d.Location).WithMany(p => p.InvoiceCustomers)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_InvoiceCustomer_Location");

            entity.HasOne(d => d.SalesDelivery).WithMany(p => p.InvoiceCustomers)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_InvoiceCustomer_SalesDelivery");
        });

        modelBuilder.Entity<InvoiceCustomerDetail>(entity =>
        {
            entity.HasOne(d => d.InvoiceCustomer).WithMany(p => p.InvoiceCustomerDetails)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_InvoiceCustomerDetail_InvoiceCustomer");

            entity.HasOne(d => d.Product).WithMany(p => p.InvoiceCustomerDetails)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_InvoiceCustomerDetail_Product");
        });

        modelBuilder.Entity<InvoiceSupplier>(entity =>
        {
            entity.Property(e => e.CreatedAt).HasDefaultValueSql("(sysdatetime())", "DF_InvoiceSupplier_CreatedAt");
            entity.Property(e => e.Currency).HasDefaultValue("IDR", "DF_InvoiceSupplier_Currency");
            entity.Property(e => e.DueDate).HasDefaultValueSql("(sysdatetime())", "DF_InvoiceSupplier_DueDate");
            entity.Property(e => e.InvoiceDate).HasDefaultValueSql("(sysdatetime())", "DF_InvoiceSupplier_InvoiceDate");

            entity.HasOne(d => d.PurchaseOrder).WithMany(p => p.InvoiceSuppliers)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_InvoiceSupplier_PurchaseOrder");

            entity.HasOne(d => d.Supplier).WithMany(p => p.InvoiceSuppliers)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_InvoiceSupplier_Supplier");
        });

        modelBuilder.Entity<InvoiceSupplierDetail>(entity =>
        {
            entity.HasOne(d => d.InvoiceSupplier).WithMany(p => p.InvoiceSupplierDetails)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_InvoiceSupplierDetail_SupplierInvoice");

            entity.HasOne(d => d.Product).WithMany(p => p.InvoiceSupplierDetails)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_InvoiceSupplierDetail_Product");
        });

        modelBuilder.Entity<Location>(entity =>
        {
            entity.Property(e => e.CreatedAt).HasDefaultValueSql("(sysdatetime())", "DF_Location_CreatedAt");
            entity.Property(e => e.UpdatedAt).HasDefaultValueSql("(sysdatetime())", "DF_Location_UpdatedAt");
            entity.Property(e => e.isActive).HasDefaultValue(true, "DF_Location_isActive");
        });

        modelBuilder.Entity<Product>(entity =>
        {
            entity.Property(e => e.ProductID).ValueGeneratedNever();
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

        modelBuilder.Entity<ProductImage>(entity =>
        {
            entity.Property(e => e.UpdatedAt).HasDefaultValueSql("(sysdatetime())", "DF_ProductImage_UpdatedAt");

            entity.HasOne(d => d.Product).WithMany(p => p.ProductImages)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_ProductImage_Product");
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

            entity.HasOne(d => d.Reason).WithMany(p => p.PurchaseReturnDetails)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_PurchaseReturnDetail_Reason");

            entity.HasOne(d => d.ReturnType).WithMany(p => p.PurchaseReturnDetails)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_PurchaseReturnDetail_ReturnType");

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

        modelBuilder.Entity<ReturnType>(entity =>
        {
            entity.Property(e => e.UpdatedAt).HasDefaultValueSql("(sysdatetime())", "DF_ReturnType_UpdatedAt");
            entity.Property(e => e.isActive).HasDefaultValue(true, "DF_ReturnType_isActive");
        });

        modelBuilder.Entity<Role>(entity =>
        {
            entity.Property(e => e.CreatedAt).HasDefaultValueSql("(sysdatetime())", "DF_Role_CreatedAt");
            entity.Property(e => e.UpdatedAt).HasDefaultValueSql("(sysdatetime())", "DF_Role_UpdatedAt");
            entity.Property(e => e.isActive).HasDefaultValue(true, "DF_Role_isActive");
        });

        modelBuilder.Entity<RolePermission>(entity =>
        {
            entity.Property(e => e.UpdatedAt).HasDefaultValueSql("(sysdatetime())", "DF_RolePermission_UpdatedAt");
            entity.Property(e => e.View).HasDefaultValue(true, "DF_RolePermission_View");

            entity.HasOne(d => d.Role).WithMany(p => p.RolePermissions)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_RolePermission_Role");
        });

        modelBuilder.Entity<SalesDelivery>(entity =>
        {
            entity.Property(e => e.CreatedAt).HasDefaultValueSql("(sysdatetime())", "DF_SalesDelivery_CreatedAt");
            entity.Property(e => e.DeliveryDate).HasDefaultValueSql("(sysdatetime())", "DF_SalesDelivery_DeliveryDate");
            entity.Property(e => e.UpdatedAt).HasDefaultValueSql("(sysdatetime())", "DF_SalesDelivery_UpdatedAt");

            entity.HasOne(d => d.Customer).WithMany(p => p.SalesDeliveries)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_SalesDelivery_Customer");

            entity.HasOne(d => d.InvoiceCustomer).WithMany(p => p.SalesDeliveries).HasConstraintName("FK_SalesDelivery_InvoiceCustomer");

            entity.HasOne(d => d.Location).WithMany(p => p.SalesDeliveries)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_SalesDelivery_Location");

            entity.HasOne(d => d.SalesOrder).WithMany(p => p.SalesDeliveries).HasConstraintName("FK_SalesDelivery_SalesOrder");
        });

        modelBuilder.Entity<SalesDeliveryDetail>(entity =>
        {
            entity.Property(e => e.ConversionFactor).HasDefaultValue(1m, "DF_SalesDeliveryDetail_ConversionFactor");

            entity.HasOne(d => d.Product).WithMany(p => p.SalesDeliveryDetails)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_SalesDeliveryDetail_Product");

            entity.HasOne(d => d.SalesDelivery).WithMany(p => p.SalesDeliveryDetails)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_SalesDeliveryDetail_SalesDelivery");

            entity.HasOne(d => d.UoMDelivery).WithMany(p => p.SalesDeliveryDetails)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_SalesDeliveryDetail_UoM");
        });

        modelBuilder.Entity<SalesOrder>(entity =>
        {
            entity.Property(e => e.CreatedAt).HasDefaultValueSql("(sysdatetime())", "DF_SalesOrder_CreatedAt");
            entity.Property(e => e.OrderDate).HasDefaultValueSql("(sysdatetime())", "DF_SalesOrder_OrderDate");
            entity.Property(e => e.UpdatedAt).HasDefaultValueSql("(sysdatetime())", "DF_SalesOrder_UpdatedAt");

            entity.HasOne(d => d.Customer).WithMany(p => p.SalesOrders)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_SalesOrder_Customer");

            entity.HasOne(d => d.Location).WithMany(p => p.SalesOrders)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_SalesOrder_Location");
        });

        modelBuilder.Entity<SalesOrderDetail>(entity =>
        {
            entity.HasOne(d => d.Product).WithMany(p => p.SalesOrderDetails)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_SalesOrderDetail_Product");

            entity.HasOne(d => d.SalesOrder).WithMany(p => p.SalesOrderDetails)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_SalesOrderDetail_SalesOrder");
        });

        modelBuilder.Entity<SalesReturn>(entity =>
        {
            entity.Property(e => e.CreatedAt).HasDefaultValueSql("(sysdatetime())", "DF_SalesReturn_CreatedAt");
            entity.Property(e => e.ReturnDate).HasDefaultValueSql("(sysdatetime())", "DF_SalesReturn_ReturnDate");
            entity.Property(e => e.UpdatedAt).HasDefaultValueSql("(sysdatetime())", "DF_SalesReturn_UpdatedAt");

            entity.HasOne(d => d.Customer).WithMany(p => p.SalesReturns)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_SalesReturn_Customer");

            entity.HasOne(d => d.Location).WithMany(p => p.SalesReturns)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_SalesReturn_Location");

            entity.HasOne(d => d.SalesDelivery).WithMany(p => p.SalesReturns).HasConstraintName("FK_SalesReturn_SalesDelivery");
        });

        modelBuilder.Entity<SalesReturnDetail>(entity =>
        {
            entity.Property(e => e.ProductCode).IsFixedLength();

            entity.HasOne(d => d.Movement).WithMany(p => p.SalesReturnDetails).HasConstraintName("FK_SalesReturnDetail_StockMovement");

            entity.HasOne(d => d.Product).WithMany(p => p.SalesReturnDetails)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_SalesReturnDetail_Product");

            entity.HasOne(d => d.Reason).WithMany(p => p.SalesReturnDetails)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_SalesReturnDetail_Reason");

            entity.HasOne(d => d.ReturnType).WithMany(p => p.SalesReturnDetails)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_SalesReturnDetail_ReturnType");

            entity.HasOne(d => d.SalesReturn).WithMany(p => p.SalesReturnDetails)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_SalesReturnDetail_SalesReturn");

            entity.HasOne(d => d.UoMReturn).WithMany(p => p.SalesReturnDetails)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_SalesReturnDetail_UoM");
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
            entity.HasOne(d => d.Movement).WithMany(p => p.StockAdjustmentDetails)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_StockAdjustmentDetail_StockMovement");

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

        modelBuilder.Entity<StockOpname>(entity =>
        {
            entity.Property(e => e.CreatedAt).HasDefaultValueSql("(sysdatetime())", "DF_StockOpname_CreatedAt");
            entity.Property(e => e.UpdatedAt).HasDefaultValueSql("(sysdatetime())", "DF_StockOpname_UpdatedAt");

            entity.HasOne(d => d.Location).WithMany(p => p.StockOpnames)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_StockOpname_Location");
        });

        modelBuilder.Entity<StockOpnameDetail>(entity =>
        {
            entity.HasOne(d => d.Movement).WithMany(p => p.StockOpnameDetails).HasConstraintName("FK_StockOpnameDetail_StockMovement");

            entity.HasOne(d => d.Product).WithMany(p => p.StockOpnameDetails)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_StockOpnameDetail_Product");

            entity.HasOne(d => d.StockOpname).WithMany(p => p.StockOpnameDetails)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_StockOpnameDetail_StockOpname");
        });

        modelBuilder.Entity<StockPlacement>(entity =>
        {
            entity.Property(e => e.UpdatedAt).HasDefaultValueSql("(sysdatetime())", "DF_StockPlacement_UpdatedAt");

            entity.HasOne(d => d.Bin).WithMany(p => p.StockPlacements)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_StockPlacement_Bin");

            entity.HasOne(d => d.Location).WithMany(p => p.StockPlacements)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_StockPlacement_Location");

            entity.HasOne(d => d.Product).WithMany(p => p.StockPlacements)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_StockPlacement_Product");
        });

        modelBuilder.Entity<StoreCart>(entity =>
        {
            entity.HasKey(e => new { e.StoreCustomerID, e.Status, e.ProductID }).HasName("PK_StoreCart_1");

            entity.Property(e => e.CreatedAt).HasDefaultValueSql("(sysdatetime())", "DF_StoreCart_CreatedAt");
            entity.Property(e => e.Qty).HasDefaultValue(1, "DF_StoreCart_Qty");
            entity.Property(e => e.UpdatedAt).HasDefaultValueSql("(sysdatetime())", "DF_StoreCart_UpdatedAt");

            entity.HasOne(d => d.Product).WithMany(p => p.StoreCarts)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_StoreCart_Product");

            entity.HasOne(d => d.StoreCustomer).WithMany(p => p.StoreCarts)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_StoreCart_StoreCustomerAccount");

            entity.HasOne(d => d.Uom).WithMany(p => p.StoreCarts)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_StoreCart_UoM");
        });

        modelBuilder.Entity<StoreCartSummary>(entity =>
        {
            entity.Property(e => e.StoreCustomerID).ValueGeneratedNever();
            entity.Property(e => e.UpdatedAt).HasDefaultValueSql("(sysdatetime())", "DF_StoreCartSummary_UpdatedAt");

            entity.HasOne(d => d.StoreCustomer).WithOne(p => p.StoreCartSummary)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_StoreCartSummary_StoreCustomerAccount");
        });

        modelBuilder.Entity<StoreCustomerAccount>(entity =>
        {
            entity.HasKey(e => e.StoreCustomerID).HasName("PK_StoreCustomerAccount_1");

            entity.Property(e => e.CreatedAt).HasDefaultValueSql("(sysdatetime())", "DF_StoreCustomerAccount_CreatedAt");
            entity.Property(e => e.IsActive).HasDefaultValue(true, "DF_StoreCustomerAccount_IsActive");
            entity.Property(e => e.StoreCustomerAccountID).HasDefaultValueSql("(newid())", "DF_StoreCustomerAccount_StoreCustomerID");
            entity.Property(e => e.UpdatedAt).HasDefaultValueSql("(sysdatetime())", "DF_StoreCustomerAccount_UpdatedAt");
        });

        modelBuilder.Entity<StoreCustomerAddress>(entity =>
        {
            entity.Property(e => e.UpdatedAt).HasDefaultValueSql("(sysdatetime())", "DF_StoreCustomerAddress_UpdatedAt");

            entity.HasOne(d => d.StoreCustomer).WithMany(p => p.StoreCustomerAddresses)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_StoreCustomerAddress_StoreCustomerAccount");
        });

        modelBuilder.Entity<StoreCustomerOrder>(entity =>
        {
            entity.Property(e => e.CreatedAt).HasDefaultValueSql("(sysdatetime())", "DF_StoreCustomerOrder_CreatedAt");
            entity.Property(e => e.UpdatedAt).HasDefaultValueSql("(sysdatetime())", "DF_StoreCustomerOrder_UpdatedAt");

            entity.HasOne(d => d.StoreCustomerAddress).WithMany(p => p.StoreCustomerOrders)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_StoreCustomerOrder_StoreCustomerAddress");

            entity.HasOne(d => d.StoreCustomer).WithMany(p => p.StoreCustomerOrders)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_StoreCustomerOrder_StoreCustomerAccount");
        });

        modelBuilder.Entity<StoreCustomerOrderDetail>(entity =>
        {
            entity.Property(e => e.UpdatedAt).HasDefaultValueSql("(sysdatetime())", "DF_StoreCustomerOrderDetail_UpdatedAt");

            entity.HasOne(d => d.StoreCustomerOrder).WithMany(p => p.StoreCustomerOrderDetails)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_StoreCustomerOrderDetail_StoreCustomerOrder");
        });

        modelBuilder.Entity<StoreRefreshToken>(entity =>
        {
            entity.Property(e => e.CreatedAt).HasDefaultValueSql("(sysdatetime())", "DF_StoreRefreshToken_CreatedAt");
            entity.Property(e => e.RevokedAt).HasDefaultValueSql("(sysdatetime())", "DF_StoreRefreshToken_RevokedAt");

            entity.HasOne(d => d.StoreCustomer).WithMany(p => p.StoreRefreshTokens)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_StoreRefreshToken_StoreCustomerAccount");
        });

        modelBuilder.Entity<Supplier>(entity =>
        {
            entity.Property(e => e.CreatedAt).HasDefaultValueSql("(sysdatetime())", "DF_Supplier_CreatedAt");
            entity.Property(e => e.UpdatedAt).HasDefaultValueSql("(sysdatetime())", "DF_Supplier_UpdatedAt");
            entity.Property(e => e.isActive).HasDefaultValue(true, "DF_Supplier_isActive");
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

        modelBuilder.Entity<VoidTransaction>(entity =>
        {
            entity.Property(e => e.CreatedAt).HasDefaultValueSql("(sysdatetime())", "DF_VoidTransaction_CreatedAt");

            entity.HasOne(d => d.Reason).WithMany(p => p.VoidTransactions)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_VoidTransaction_Reason");

            entity.HasOne(d => d.ReferenceTransactionType).WithMany(p => p.VoidTransactions)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_VoidTransaction_TransactionType");
        });

        OnModelCreatingPartial(modelBuilder);
    }

    partial void OnModelCreatingPartial(ModelBuilder modelBuilder);
}

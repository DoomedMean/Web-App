using JC.Server.Data;
using JC.Server.Models;
using JC.Server.Shared.Classes;
using JC.Server.Shared.DTOs;
using Microsoft.EntityFrameworkCore;
using System.Text.Json;
using static JC.Server.Shared.DTOs.Pagination;

namespace JC.Server.Modules.Sales.CustomerOrders
{
    public class CustomerOrderRepository : ICustomerOrderRepository
    {
        protected readonly AppDbContext _context;
        private readonly SqlAction _sqlAction;
        private readonly ILogger<CustomerOrderRepository> _logger;

        public CustomerOrderRepository(AppDbContext context, SqlAction sqlAction, ILogger<CustomerOrderRepository> logger)
        {
            _context = context;
            _sqlAction = sqlAction;
            _logger = logger;
        }

        #region
        public async Task<StoreCustomerOrder?> GetStoreCustomerOrderById(int StoreCustomerOrderID)
        {
            return await _context.StoreCustomerOrders
                .Include(a => a.StoreCustomerOrderDetails)
                .FirstOrDefaultAsync(q => q.StoreCustomerOrderID == StoreCustomerOrderID);
        }
        public async Task AddAsync(StoreCustomerOrder entity, string StoreCustomerAccountName)
        {
            // PRODUCTION READY: Use SP with built-in audit logging
            // Audit log will capture:
            // - Who tried to create Transaction
            // - When it was attempted
            // - Whether it succeeded or failed
            // - Error details if failed
            // - Request data for debugging

            // Serialize details to JSON
            var detailsJson = JsonSerializer.Serialize(
                entity.StoreCustomerOrderDetails.Select(d => new
                {
                    productID = d.ProductID,
                    productCode = d.ProductCode,
                    productName = d.ProductName,
                    uomID = d.UomID,
                    uomCode = d.UomCode,
                    uomName = d.UomName,
                    qty = d.Qty,
                    pricePerUom = d.PricePerUom,
                    totalPriceItem = d.TotalPriceItem,
                    updatedAt = d.UpdatedAt
                })
            );

            // Create command with type-safe properties
            var command = new CreateCommand
            {
                StoreCustomerID = entity.StoreCustomerID,
                ReceiverName = entity.ReceiverName,
                TotalDiscount = entity.TotalDiscount,
                TotalPrice = entity.TotalPrice,
                FinalPrice = entity.FinalPrice,
                StoreCustomerAddressID = entity.StoreCustomerAddressID,
                Address = entity.Address,
                PhoneNumber = entity.PhoneNumber,
                PaymentMethod = entity.PaymentMethod,
                Note = entity.Note,
                Status = entity.Status,
                CreatedAt = entity.CreatedAt,
                CreatedBy = StoreCustomerAccountName,
                DetailsJSON = detailsJson,
            };

            // Get parameters from command
            var parameters = command.ToSqlParameters();

            try
            {
                // Execute stored procedure with audit logging
                // sp will:
                // 1. Generate Transaction number
                // 2. Log attempt to DocumentCreationAudit table (business audit)
                // 3. Insert Master Table and details
                // 4. Update audit log with success/failure
                await _context.Database.ExecuteSqlRawAsync(
                    @"EXEC sp_StoreCustomerOrder 
                         @StoreCustomerID, @ReceiverName, @TotalDiscount,
                         @TotalPrice, @FinalPrice, @StoreCustomerAddressID, @Address, @PhoneNumber, @PaymentMethod, @Note, @Status, @CreatedAt, @CreatedBy, @DetailsJSON, 
                         @StoreCustomerOrderID OUTPUT, @StoreCustomerOrderNo OUTPUT",
                    parameters
                );

                // Update command with output values
                command.SetOutputValues(parameters);

                // Set the generated values back to entity
                entity.StoreCustomerOrderID = command.StoreCustomerOrderID!.Value;
                entity.StoreCustomerOrderNo = command.StoreCustomerOrderNo!;

                // Log success (application level)
                _logger.LogInformation(
                    "StoreCustomerOrder created successfully. No: {No}, ID: {ID}",
                    entity.StoreCustomerOrderNo, entity.StoreCustomerOrderID
                );

                // Reload entity with includes to populate navigation properties
                var reloaded = await GetStoreCustomerOrderById(entity.StoreCustomerOrderID);
                if (reloaded != null)
                {
                    entity.StoreCustomerOrderDetails = reloaded.StoreCustomerOrderDetails;
                }
            }
            catch (Exception ex)
            {
                // ? IMPORTANT: Log to application log (MongoDB/file) for technical debugging
                // This is DIFFERENT from DocumentCreationAudit table (business audit)

                // Application log captures:
                // - Full stack trace
                // - Exception details
                // - Request context
                // - For developer debugging
                _logger.LogError(ex,
                    "Failed to create StoreCustomerOrder. Customer: {CustomerID}, OrderDate: {OrderDate}, Status: {Status}, CreatedAt: {CreatedAt}, Details: {Details}",
                    entity.StoreCustomerID, entity.CreatedAt, entity.Status, entity.CreatedAt, JsonSerializer.Serialize(entity.StoreCustomerOrderDetails, new JsonSerializerOptions { WriteIndented = true })
                );

                // DocumentCreationAudit table already logged (by SP):
                // - Business audit trail
                // - Who/When/What
                // - For compliance/finance

                // Both logs serve different purposes:
                // - Application log: Technical debugging (developers)
                // - Audit table: Business compliance (auditors)

                throw new InvalidOperationException("Failed to save Sales Order. Please contact administrator.");
            }
        }
        public async Task<IEnumerable<StoreCustomerOrder>?> GetAllOrderByCustomerIdAsync(int customerID)
        {
            var query = await _context.StoreCustomerOrders
                .Include(a => a.StoreCustomerOrderDetails)
                .Where(q => q.StoreCustomerID == customerID)
                .ToListAsync();
            return query;
        }
        public async Task<IEnumerable<StoreCustomerOrder>?> GetAllOrderAsync()
        {
            var query = await _context.StoreCustomerOrders.AsNoTracking()
                .Include(a => a.StoreCustomerOrderDetails)
                .ToListAsync();
            return query;
        }
        #endregion

        public async Task UpdateAsync(SalesOrder entity)
        {
            // BETTER: Use Command DTO for maintainability

            // Serialize details to JSON
            var detailsJson = JsonSerializer.Serialize(
                entity.SalesOrderDetails.Select(d => new
                {
                    SalesOrderID = d.SalesOrderID,
                    productID = d.ProductID,
                    productCode = d.ProductCode,
                    productName = d.ProductName,
                    uomID = d.UoMOrderID,
                    uomCode = d.UoMOrderCode,
                    uomName = d.UoMOrderName,
                    conversionFactor = d.ConversionFactor,
                    qty = d.QtyOrder,
                    qtyBase = d.QtyOrderBase,
                    pricePerUoM = d.PricePerUoM
                })
            );

            // Create command with type-safe properties
            //var command = new UpdateCommand
            //{
            //    SalesOrderNo = entity.SalesOrderNo,
            //    LocationID = entity.LocationID,
            //    LocationCode = entity.LocationCode,
            //    LocationName = entity.LocationName,
            //    CustomerID = entity.CustomerID,
            //    CustomerCode = entity.CustomerCode,
            //    CustomerName = entity.CustomerName,
            //    OrderDate = entity.OrderDate,
            //    Status = entity.Status,
            //    CreatedBy = entity.CreatedBy,
            //    DetailsJSON = detailsJson
            //};

            //// Execute stored procedure
            //await _context.Database.ExecuteSqlRawAsync(
            //    @"EXEC sp_UpdatePurchaseOrder 
            //         @PurchaseOrderID, @PurchaseOrderTypeID, @SupplierID, @OrderDate, @Status, @UpdatedBy, @DetailsJSON",
            //    command.ToSqlParameters()
            //);
        }

        public async Task<bool> ExistsByNoAsync(string salesOrderNo, int? excludeId = null)
        {
            var query = _context.SalesOrders.Where(pr => pr.SalesOrderNo == salesOrderNo);

            if (excludeId.HasValue)
            {
                query = query.Where(pr => pr.SalesOrderID != excludeId.Value);
            }

            return await query.AnyAsync();
        }
    }
}

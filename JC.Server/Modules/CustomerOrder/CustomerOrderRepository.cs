using JC.Server.Data;
using JC.Server.Models;
using JC.Server.Shared.Classes;
using JC.Server.Shared.DTOs;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using System.Data;
using System.Text.Json;
using ZstdSharp.Unsafe;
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
        public async Task<StoreCustomerOrder?> GetStoreCustomerOrderByTransactionNo(int StoreCustomerID, string TransactionNo)
        {
            return await _context.StoreCustomerOrders
                .Include(a => a.StoreCustomerOrderDetails)
                .FirstOrDefaultAsync(q => q.StoreCustomerID == StoreCustomerID && q.StoreCustomerOrderNo == TransactionNo);
        }
        public async Task AddAsync(StoreCustomerOrder entity, string StoreCustomerAccountName, Guid StoreCustomerAccountID)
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
                StoreCustomerAccountID = StoreCustomerAccountID,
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
                         @StoreCustomerID, @StoreCustomerAccountID, @ReceiverName, @TotalDiscount,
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
            var query = await _context.StoreCustomerOrders.AsNoTracking()
                .Include(a => a.StoreCustomerOrderDetails)
                .Where(q => q.StoreCustomerID == customerID)
                .OrderByDescending(q => q.CreatedAt)
                .ToListAsync();
            return query;
        }
        public async Task<IEnumerable<StoreCustomerOrder>?> GetAllOrderAsync()
        {
            var query = await _context.StoreCustomerOrders.AsNoTracking()
                .Include(a => a.StoreCustomerOrderDetails)
                .OrderByDescending(q => q.CreatedAt)
                .ToListAsync();
            return query;
        }
        public async Task UpdateAsync(StoreCustomerOrder entity)
        {
            _context.StoreCustomerOrders.Update(entity);
            await _context.SaveChangesAsync();
        }

        public async Task<(bool Success, string? InsufficientItemsJson)> DeductStockAsync(
            int storeCustomerOrderID, int locationID, string updatedBy)
        {
            var command = new DeductStockCommand
            {
                StoreCustomerOrderID = storeCustomerOrderID,
                LocationID = locationID,
                UpdatedBy = updatedBy
            };

            var parameters = command.ToSqlParameters();

            try
            {
                // Use SqlConnection directly so output params are reliably
                // returned even when the SP does an internal ROLLBACK.
                // EF Core's ExecuteSqlRawAsync does not guarantee this.
                var connectionString = _context.Database.GetConnectionString();
                await using var conn = new SqlConnection(connectionString);
                await conn.OpenAsync();

                await using var cmd = new SqlCommand("sp_StockCustomerOrderDeduct", conn)
                {
                    CommandType = CommandType.StoredProcedure
                };

                foreach (var p in parameters)
                    cmd.Parameters.Add(p);

                await cmd.ExecuteNonQueryAsync();

                command.SetOutputValues(parameters);

                _logger.LogInformation(
                    "Stock deduction for StoreCustomerOrderID {ID}: Success={Success}, HasItems={HasItems}",
                    storeCustomerOrderID, command.Success, !string.IsNullOrEmpty(command.InsufficientItemsJSON));

                return (command.Success ?? false, command.InsufficientItemsJSON);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex,
                    "Failed to deduct stock for StoreCustomerOrderID {ID}", storeCustomerOrderID);
                throw new InvalidOperationException("Failed to deduct stock. Please contact administrator.");
            }
        }
        #endregion
    }
}

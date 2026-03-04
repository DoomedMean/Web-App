using JC.Server.Data;
using JC.Server.Models;
using Microsoft.EntityFrameworkCore;
using System.Text.Json;
using System.Text.Json.Serialization;
using static JC.Server.Data.GenericClass;

namespace JC.Server.Modules.SalesDeliveries
{
    public class SalesDeliveryRepository : ISalesDeliveryRepository
    {
        protected readonly AppDbContext _context;
        private readonly ILogger<SalesDeliveryRepository> _logger;

        public SalesDeliveryRepository(AppDbContext context, ILogger<SalesDeliveryRepository> logger)
        {
            _context = context;
            _logger = logger;
        }

        public async Task<IEnumerable<SalesDelivery>> GetAllAsync()
        {
            var query = await _context.SalesDeliveries.AsNoTracking().ToListAsync();
            return query;
        }

        public async Task<PaginationResult<SalesDelivery>> GetByPageAsync(
            int page, int pageSize, string? searchTerm,
            int? locationID, int? customerID, string? status,
            DateTime? dateFrom, DateTime? dateTo
            )
        {
            var query = _context.SalesDeliveries.AsNoTracking().AsQueryable();

            if (dateFrom.HasValue && dateTo.HasValue)
            {
                query = query.Where(q => q.DeliveryDate >= dateFrom.Value && q.DeliveryDate <= dateTo.Value);
            }
            else if (dateFrom.HasValue)
            {
                query = query.Where(q => q.DeliveryDate >= dateFrom.Value);
            }
            else if (dateTo.HasValue)
            {
                query = query.Where(q => q.DeliveryDate <= dateTo.Value);
            }

            if (locationID.GetValueOrDefault() > 0)
            {
                query = query.Where(q => q.LocationID == locationID);
            }

            if (customerID.GetValueOrDefault() > 0)
            {
                query = query.Where(q => q.CustomerID == customerID);
            }

            if (!string.IsNullOrWhiteSpace(status))
            {
                query = query.Where(q => q.Status == status);
            }

            if (!string.IsNullOrWhiteSpace(searchTerm))
            {
                query = query.Where(q => q.SalesDeliveryNo.Contains(searchTerm) || q.SalesOrderNo.Contains(searchTerm));
            }

            var countfinalquery = await query.CountAsync();

            var finalquery = await query
                                    .OrderByDescending(a => a.SalesDeliveryNo)
                                    .Skip((page - 1) * pageSize).Take(pageSize)
                                    .ToListAsync();

            return new PaginationResult<SalesDelivery>
            {
                TotalCount = countfinalquery,
                Items = finalquery
            };
        }

        public async Task<SalesDelivery?> GetByIdAsync(int id)
        {
            var query = await _context.SalesDeliveries
                .Include(a => a.SalesDeliveryDetails)
                .FirstOrDefaultAsync(q => q.SalesDeliveryID == id);
            return query;
        }

        public async Task AddAsync(SalesDelivery entity)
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
                entity.SalesDeliveryDetails.Select(d => new
                {
                    productID = d.ProductID,
                    productCode = d.ProductCode,
                    productName = d.ProductName,
                    uomID = d.UoMDeliveryID,
                    uomCode = d.UoMDeliveryCode,
                    uomName = d.UoMDeliveryName,
                    conversionFactor = d.ConversionFactor,
                    qty = d.QtyDelivered,
                    qtyBase = d.QtyDeliveredBase,
                    pricePerUom = d.PricePerUoM
                })
            );

            // Create command with type-safe properties
            var command = new CreateCommand
            {
                SalesOrderID = entity.SalesOrderID,
                SalesOrderNo = entity.SalesOrderNo,
                LocationID = entity.LocationID,
                LocationCode = entity.LocationCode,
                LocationName = entity.LocationName,
                CustomerID = entity.CustomerID,
                CustomerCode = entity.CustomerCode,
                CustomerName = entity.CustomerName,
                DeliveryDate = entity.DeliveryDate,
                Status = entity.Status,
                CreatedBy = entity.CreatedBy,
                DetailsJSON = detailsJson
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
                    @"EXEC sp_SalesDelivery 
                         @SalesOrderID, @SalesOrderNo, @LocationID, @LocationCode, @LocationName,
                         @CustomerID, @CustomerCode, @CustomerName, @DeliveryDate, @Status, @CreatedBy, @DetailsJSON, 
                         @SalesDeliveryID OUTPUT, @SalesDeliveryNo OUTPUT",
                    parameters
                );

                // Update command with output values
                command.SetOutputValues(parameters);

                // Set the generated values back to entity
                entity.SalesDeliveryID = command.SalesDeliveryID!.Value;
                entity.SalesDeliveryNo = command.SalesDeliveryNo!;

                // Log success (application level)
                _logger.LogInformation(
                    "SalesDelivery created successfully. No: {No}, ID: {ID}",
                    entity.SalesDeliveryNo, entity.SalesDeliveryID
                );

                // Reload entity with includes to populate navigation properties
                var reloaded = await GetByIdAsync(entity.SalesDeliveryID);
                if (reloaded != null)
                {
                    entity.Customer = reloaded.Customer;
                    entity.SalesDeliveryDetails = reloaded.SalesDeliveryDetails;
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
                    "Failed to create SalesDelivery. Customer: {CustomerID}, DeliveryDate: {DeliveryDate}, Status: {Status}, CreatedBy: {CreatedBy}, Details: {Details}",
                    entity.CustomerID, entity.DeliveryDate, entity.Status, entity.CreatedBy, JsonSerializer.Serialize(entity.SalesDeliveryDetails, new JsonSerializerOptions { WriteIndented = true })
                );

                // DocumentCreationAudit table already logged (by SP):
                // - Business audit trail
                // - Who/When/What
                // - For compliance/finance

                // Both logs serve different purposes:
                // - Application log: Technical debugging (developers)
                // - Audit table: Business compliance (auditors)

                throw new InvalidOperationException(ex.Message);
            }
        }

        public async Task UpdateAsync(SalesDelivery entity)
        {
            // BETTER: Use Command DTO for maintainability

            // Serialize details to JSON
            var detailsJson = JsonSerializer.Serialize(
                entity.SalesDeliveryDetails.Select(d => new
                {
                    salesDeliveryID = d.SalesDeliveryID,
                    productID = d.ProductID,
                    productCode = d.ProductCode,
                    productName = d.ProductName,
                    uomID = d.UoMDeliveryID,
                    uomCode = d.UoMDeliveryCode,
                    uomName = d.UoMDeliveryName,
                    conversionFactor = d.ConversionFactor,
                    qty = d.QtyDelivered,
                    qtyBase = d.QtyDeliveredBase,
                    pricePerUoM = d.PricePerUoM
                })
            );

            // Create command with type-safe properties
            var command = new UpdateCommand
            {
                SalesDeliveryNo = entity.SalesDeliveryNo,
                SalesOrderID = entity.SalesOrderID,
                SalesOrderNo = entity.SalesOrderNo,
                LocationID = entity.LocationID,
                LocationCode = entity.LocationCode,
                LocationName = entity.LocationName,
                CustomerID = entity.CustomerID,
                CustomerCode = entity.CustomerCode,
                CustomerName = entity.CustomerName,
                DeliveryDate = entity.DeliveryDate,
                Status = entity.Status,
                CreatedBy = entity.CreatedBy,
                DetailsJSON = detailsJson
            };

            // Execute stored procedure
            await _context.Database.ExecuteSqlRawAsync(
                @"EXEC sp_UpdatePurchaseOrder 
                     @PurchaseOrderID, @PurchaseOrderTypeID, @SupplierID, @OrderDate, @Status, @UpdatedBy, @DetailsJSON",
                command.ToSqlParameters()
            );
        }

        public async Task DeleteAsync(SalesDelivery entity)
        {
            _context.SalesDeliveries.Remove(entity);
            await _context.SaveChangesAsync();
        }

        public async Task<bool> ExistsByNoAsync(string salesDeliveryNo, int? excludeId = null)
        {
            var query = _context.SalesDeliveries.Where(pr => pr.SalesDeliveryNo == salesDeliveryNo);

            if (excludeId.HasValue)
            {
                query = query.Where(pr => pr.SalesDeliveryID != excludeId.Value);
            }

            return await query.AnyAsync();
        }

        public async Task<IEnumerable<SalesDelivery>> GetAvailableDOsAsync()
        {
            var query = await _context.SalesDeliveries
                                .Include(a => a.SalesDeliveryDetails)
                                .ToListAsync();
            return query;
        }
    }
}

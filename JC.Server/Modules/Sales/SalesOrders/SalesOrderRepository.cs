using JC.Server.Data;
using JC.Server.Models;
using JC.Server.Shared.Classes;
using JC.Server.Shared.DTOs;
using Microsoft.EntityFrameworkCore;
using System.Text.Json;
using static JC.Server.Shared.DTOs.Pagination;

namespace JC.Server.Modules.Sales.SalesOrders
{
    public class SalesOrderRepository : ISalesOrderRepository
    {
        protected readonly AppDbContext _context;
        private readonly SqlAction _sqlAction;
        private readonly ILogger<SalesOrderRepository> _logger;

        public SalesOrderRepository(AppDbContext context, SqlAction sqlAction, ILogger<SalesOrderRepository> logger)
        {
            _context = context;
            _sqlAction = sqlAction;
            _logger = logger;
        }

        public async Task<IEnumerable<SalesOrder>> GetAllAsync()
        {
            var query = await _context.SalesOrders.AsNoTracking().ToListAsync();
            return query;
        }

        public async Task<PaginationResult<SalesOrder>> GetByPageAsync(
            int page, int pageSize, string? searchTerm,
            int customerID, string? status,
            DateTime? dateFrom, DateTime? dateTo
            )
        {
            var query = _context.SalesOrders.AsNoTracking().AsQueryable();

            if (dateFrom.HasValue && dateTo.HasValue)
            {
                query = query.Where(q => q.OrderDate >= dateFrom.Value && q.OrderDate <= dateTo.Value);
            }
            else if (dateFrom.HasValue)
            {
                query = query.Where(q => q.OrderDate >= dateFrom.Value);
            }
            else if (dateTo.HasValue)
            {
                query = query.Where(q => q.OrderDate <= dateTo.Value);
            }

            if (customerID > 0)
            {
                query = query.Where(q => q.CustomerID == customerID);
            }

            if (!string.IsNullOrWhiteSpace(status))
            {
                query = query.Where(q => q.Status == status);
            }

            if (!string.IsNullOrWhiteSpace(searchTerm))
            {
                query = query.Where(q => q.SalesOrderNo.Contains(searchTerm));
            }

            var countfinalquery = await query.CountAsync();

            var finalquery = await query
                                    .OrderByDescending(a => a.SalesOrderNo)
                                    .Skip((page - 1) * pageSize).Take(pageSize)
                                    .ToListAsync();

            return new PaginationResult<SalesOrder>
            {
                TotalCount = countfinalquery,
                Items = finalquery
            };
        }

        public async Task<SalesOrder?> GetByIdAsync(int id)
        {
            var query = await _context.SalesOrders
                .Include(a => a.SalesOrderDetails)
                .FirstOrDefaultAsync(q => q.SalesOrderID == id);
            return query;
        }

        public async Task AddAsync(SalesOrder entity)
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
                entity.SalesOrderDetails.Select(d => new
                {
                    productID = d.ProductID,
                    productCode = d.ProductCode,
                    productName = d.ProductName,
                    uomID = d.UoMOrderID,
                    uomCode = d.UoMOrderCode,
                    uomName = d.UoMOrderName,
                    conversionFactor = d.ConversionFactor,
                    qty = d.QtyOrder,
                    qtyBase = d.QtyOrderBase,
                    pricePerUom = d.PricePerUoM
                })
            );

            // Create command with type-safe properties
            var command = new CreateCommand
            {
                LocationID = entity.LocationID,
                LocationCode = entity.LocationCode,
                LocationName = entity.LocationName,
                CustomerID = entity.CustomerID,
                CustomerCode = entity.CustomerCode,
                CustomerName = entity.CustomerName,
                OrderDate = entity.OrderDate,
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
                    @"EXEC sp_SalesOrder 
                         @LocationID, @LocationCode, @LocationName,
                         @CustomerID, @CustomerCode, @CustomerName, @OrderDate, @Status, @CreatedBy, @DetailsJSON, 
                         @SalesOrderID OUTPUT, @SalesOrderNo OUTPUT",
                    parameters
                );

                // Update command with output values
                command.SetOutputValues(parameters);

                // Set the generated values back to entity
                entity.SalesOrderID = command.SalesOrderID!.Value;
                entity.SalesOrderNo = command.SalesOrderNo!;

                // Log success (application level)
                _logger.LogInformation(
                    "SalesOrder created successfully. No: {No}, ID: {ID}",
                    entity.SalesOrderNo, entity.SalesOrderID
                );

                // Reload entity with includes to populate navigation properties
                var reloaded = await GetByIdAsync(entity.SalesOrderID);
                if (reloaded != null)
                {
                    entity.Customer = reloaded.Customer;
                    entity.SalesOrderDetails = reloaded.SalesOrderDetails;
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
                    "Failed to create SalesOrder. Customer: {CustomerID}, OrderDate: {OrderDate}, Status: {Status}, CreatedBy: {CreatedBy}, Details: {Details}",
                    entity.CustomerID, entity.OrderDate, entity.Status, entity.CreatedBy, JsonSerializer.Serialize(entity.SalesOrderDetails, new JsonSerializerOptions { WriteIndented = true })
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
            var command = new UpdateCommand
            {
                SalesOrderNo = entity.SalesOrderNo,
                LocationID = entity.LocationID,
                LocationCode = entity.LocationCode,
                LocationName = entity.LocationName,
                CustomerID = entity.CustomerID,
                CustomerCode = entity.CustomerCode,
                CustomerName = entity.CustomerName,
                OrderDate = entity.OrderDate,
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

        public async Task VoidAsync(int id, VoidRequest dto)
        {
            await _sqlAction.VoidAsync(
                module: "SalesOrder",
                spName: "sp_VoidSalesOrder",
                id: id,
                dto: dto
            );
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

        public async Task<IEnumerable<SalesOrder>> GetAvailableSOsAsync()
        {
            var query = await _context.SalesOrders
                                .Include(a => a.SalesOrderDetails)
                                .Where(a =>
                                (a.Status == AppEnum.StatusDocument.Approve.ToString()
                                    || a.Status == AppEnum.StatusDocument.Partial.ToString())
                                && a.SalesOrderDetails.Any(x => x.QtyDelivered < x.QtyOrder)
                                )
                                .ToListAsync();
            return query;
        }
    }
}

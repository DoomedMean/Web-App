using JC.Server.Data;
using JC.Server.Models;
using JC.Server.Shared.Classes;
using JC.Server.Shared.DTOs;
using Microsoft.EntityFrameworkCore;
using System.Text.Json;
using static JC.Server.Shared.DTOs.Pagination;

namespace JC.Server.Modules.Sales.SalesReturns
{
    public class SalesReturnRepository : ISalesReturnRepository
    {
        protected readonly AppDbContext _context;
        private readonly SqlAction _sqlAction;
        private readonly ILogger<SalesReturnRepository> _logger;

        public SalesReturnRepository(AppDbContext context, SqlAction sqlAction, ILogger<SalesReturnRepository> logger)
        {
            _context = context;
            _sqlAction = sqlAction;
            _logger = logger;
        }

        public async Task<IEnumerable<SalesReturn>> GetAllAsync()
        {
            var query = await _context.SalesReturns.ToListAsync();
            return query;
        }

        public async Task<PaginationResult<SalesReturn>> GetByPageAsync(
            int page, int pageSize, string? searchTerm,
            int? customerID, string? status,
            DateTime? dateFrom, DateTime? dateTo
            )
        {
            var query = _context.SalesReturns.AsQueryable();
            if (dateFrom.HasValue && dateTo.HasValue)
            {
                query = query.Where(q => q.ReturnDate >= dateFrom.Value && q.ReturnDate <= dateTo.Value);
            }
            else if (dateFrom.HasValue)
            {
                query = query.Where(q => q.ReturnDate >= dateFrom.Value);
            }
            else if (dateTo.HasValue)
            {
                query = query.Where(q => q.ReturnDate <= dateTo.Value);
            }

            if (customerID.HasValue)
            {
                query = query.Where(q => q.CustomerID == customerID.Value);
            }

            if (!string.IsNullOrWhiteSpace(status))
            {
                query = query.Where(q => q.Status == status);
            }

            if (!string.IsNullOrWhiteSpace(searchTerm))
            {
                query = query.Where(q => q.SalesReturnNo.Contains(searchTerm) || q.SalesDeliveryNo.Contains(searchTerm));
            }

            var countfinalquery = await query.CountAsync();

            var finalquery = await query
                                    .Include(a => a.Customer)
                                    .OrderByDescending(a => a.SalesReturnNo)
                                    .Skip((page - 1) * pageSize).Take(pageSize)
                                    .ToListAsync();

            return new PaginationResult<SalesReturn>
            {
                TotalCount = countfinalquery,
                Items = finalquery
            };
        }

        public async Task<SalesReturn?> GetByIdAsync(int id)
        {
            var query = await _context.SalesReturns
                .Include(a => a.Customer)
                .Include(a => a.Location)
                .Include(a => a.SalesReturnDetails)
                    .ThenInclude(a => a.Product)
                .FirstOrDefaultAsync(q => q.SalesReturnID == id);
            return query;
        }

        public async Task AddAsync(SalesReturn entity)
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
                entity.SalesReturnDetails.Select(d => new
                {
                    productID = d.ProductID,
                    productCode = d.ProductCode,
                    productName = d.ProductName,
                    uomReturnID = d.UoMReturnID,
                    uomReturnCode = d.UoMReturnCode,
                    uomReturnName = d.UoMReturnName,
                    conversionFactor = d.ConversionFactor,
                    qtyReturn = d.QtyReturn,
                    qtyReturnBase = d.QtyReturnBase,
                    pricePerUoM = d.PricePerUoM,
                    reasonID = d.ReasonID,
                    reasonCode = d.ReasonCode,
                    reasonName = d.ReasonName,
                    returnTypeID = d.ReturnTypeID,
                    returnTypeCode = d.ReturnTypeCode,
                    returnTypeName = d.ReturnTypeName
                })
            );

            // Create command with type-safe properties
            var command = new CreateCommand
            {
                Description = entity.Description,
                SalesDeliveryID = entity.SalesDeliveryID,
                SalesDeliveryNo = entity.SalesDeliveryNo,
                LocationID = entity.LocationID,
                LocationCode = entity.LocationCode,
                LocationName = entity.LocationName,
                CustomerID = entity.CustomerID,
                CustomerCode = entity.CustomerCode,
                CustomerName = entity.CustomerName,
                ReturnDate = entity.ReturnDate,
                Status = entity.Status,
                CreatedBy = entity.CreatedBy,
                DetailsJSON = detailsJson,
                TaxAmount = entity.TaxAmount,
                TaxAmountInPercent = entity.TaxAmountInPercent,
                ShippingCost = entity.ShippingCost,
                OtherCost = entity.OtherCost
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
                    @"EXEC sp_SalesReturn
                         @SalesDeliveryID, @SalesDeliveryNo, @LocationID, @LocationCode, @LocationName,
                         @CustomerID, @CustomerCode, @CustomerName, @ReturnDate, @Description, 
                         @TaxAmountInPercent, @TaxAmount, @ShippingCost, @OtherCost,                          
                         @Status, @CreatedBy, @DetailsJSON, 
                         @PurchaseReturnID OUTPUT, @PurchaseReturnNo OUTPUT",
                    parameters
                );

                // Update command with output values
                command.SetOutputValues(parameters);

                // Set the generated values back to entity
                entity.SalesReturnID = command.SalesReturnID!.Value;
                entity.SalesReturnNo = command.SalesReturnNo!;

                // Log success (application level)
                _logger.LogInformation(
                    "SalesReturn created successfully. No: {No}, ID: {ID}",
                    entity.SalesReturnNo, entity.SalesReturnID
                );

                // Reload entity with includes to populate navigation properties
                var reloaded = await GetByIdAsync(entity.SalesReturnID);
                if (reloaded != null)
                {
                    entity.Customer = reloaded.Customer;
                    entity.SalesReturnDetails = reloaded.SalesReturnDetails;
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
                    "Failed to create SalesReturn. Customer: {CustomerId}, ReturnDate: {ReturnDate}, Status: {Status}, CreatedBy: {CreatedBy}, Details: {Details}",
                    entity.CustomerID, entity.ReturnDate, entity.Status, entity.CreatedBy, JsonSerializer.Serialize(entity.SalesReturnDetails, new JsonSerializerOptions { WriteIndented = true })
                );

                // DocumentCreationAudit table already logged (by SP):
                // - Business audit trail
                // - Who/When/What
                // - For compliance/finance

                // Both logs serve different purposes:
                // - Application log: Technical debugging (developers)
                // - Audit table: Business compliance (auditors)

                throw new InvalidOperationException("Failed to save Sales Return. Please contact administrator.");
            }
        }

        public async Task VoidAsync(int id, VoidRequest dto)
        {
            await _sqlAction.VoidAsync(
                module: "SalesReturn",
                spName: "sp_VoidSalesReturn",
                id: id,
                dto: dto
            );
        }

        public async Task<bool> ExistsByNoAsync(string salesReturnNo, int? excludeId = null)
        {
            var query = _context.SalesReturns.Where(sr => sr.SalesReturnNo == salesReturnNo);

            if (excludeId.HasValue)
            {
                query = query.Where(sr => sr.SalesReturnID != excludeId.Value);
            }

            return await query.AnyAsync();
        }
    }
}

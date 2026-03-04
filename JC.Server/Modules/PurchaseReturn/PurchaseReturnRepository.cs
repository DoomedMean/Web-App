using JC.Server.Data;
using JC.Server.Models;
using Microsoft.EntityFrameworkCore;
using System.Text.Json;
using System.Text.Json.Serialization;
using static JC.Server.Data.GenericClass;

namespace JC.Server.Modules.PurchaseReturns
{
    public class PurchaseReturnRepository : IPurchaseReturnRepository
    {
        protected readonly AppDbContext _context;
        private readonly ILogger<PurchaseReturnRepository> _logger;

        public PurchaseReturnRepository(AppDbContext context, ILogger<PurchaseReturnRepository> logger)
        {
            _context = context;
            _logger = logger;
        }

        public async Task<IEnumerable<PurchaseReturn>> GetAllAsync()
        {
            var query = await _context.PurchaseReturns.ToListAsync();
            return query;
        }

        public async Task<PaginationResult<PurchaseReturn>> GetByPageAsync(
            int page, int pageSize, string? searchTerm,
            int? supplierID, string? status,
            DateTime? dateFrom, DateTime? dateTo
            )
        {
            var query = _context.PurchaseReturns.AsQueryable();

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

            if (supplierID >= 0)
            {
                query = query.Where(q => q.SupplierID == supplierID);
            }

            if (!string.IsNullOrWhiteSpace(status))
            {
                query = query.Where(q => q.Status == status);
            }

            if (!string.IsNullOrWhiteSpace(searchTerm))
            {
                query = query.Where(q => q.PurchaseReturnNo.Contains(searchTerm) || q.PurchaseReceiptNo.Contains(searchTerm));
            }

            var countfinalquery = await query.CountAsync();

            var finalquery = await query
                                    .Include(a => a.Supplier)
                                    .OrderByDescending(a => a.PurchaseReturnNo)
                                    .Skip((page - 1) * pageSize).Take(pageSize)
                                    .ToListAsync();

            return new PaginationResult<PurchaseReturn>
            {
                TotalCount = countfinalquery,
                Items = finalquery
            };
        }

        public async Task<PurchaseReturn?> GetByIdAsync(int id)
        {
            var query = await _context.PurchaseReturns
                .Include(a => a.Supplier)
                .Include(a => a.Location)
                .Include(a => a.PurchaseReturnDetails)
                    .ThenInclude(a => a.Product)
                .FirstOrDefaultAsync(q => q.PurchaseReturnID == id);
            return query;
        }

        public async Task AddAsync(PurchaseReturn entity)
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
                entity.PurchaseReturnDetails.Select(d => new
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
                PurchaseReceiptID = entity.PurchaseReceiptID,
                PurchaseReceiptNo = entity.PurchaseReceiptNo,
                LocationID = entity.LocationID,
                LocationCode = entity.LocationCode,
                LocationName = entity.LocationName,
                SupplierID = entity.SupplierID,
                SupplierCode = entity.SupplierCode,
                SupplierName = entity.SupplierName,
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
                    @"EXEC sp_PurchaseReturn
                         @TaxAmount, @TaxAmountInPercent, @ShippingCost, @OtherCost, @Description,
                         @PurchaseReceiptID, @PurchaseReceiptNo, @LocationID, @LocationCode, @LocationName,
                         @SupplierID, @SupplierCode, @SupplierName, @ReturnDate, @Status, @CreatedBy, @DetailsJSON, 
                         @PurchaseReturnID OUTPUT, @PurchaseReturnNo OUTPUT",
                    parameters
                );

                // Update command with output values
                command.SetOutputValues(parameters);

                // Set the generated values back to entity
                entity.PurchaseReturnID = command.PurchaseReturnID!.Value;
                entity.PurchaseReturnNo = command.PurchaseReturnNo!;

                // Log success (application level)
                _logger.LogInformation(
                    "PurchaseReturn created successfully. No: {No}, ID: {ID}",
                    entity.PurchaseReturnNo, entity.PurchaseReturnID
                );

                // Reload entity with includes to populate navigation properties
                var reloaded = await GetByIdAsync(entity.PurchaseReturnID);
                if (reloaded != null)
                {
                    entity.Supplier = reloaded.Supplier;
                    entity.PurchaseReturnDetails = reloaded.PurchaseReturnDetails;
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
                    "Failed to create PurchaseReturn. Supplier: {SupplierId}, ReturnDate: {ReturnDate}, Status: {Status}, CreatedBy: {CreatedBy}, Details: {Details}",
                    entity.SupplierID, entity.ReturnDate, entity.Status, entity.CreatedBy, JsonSerializer.Serialize(entity.PurchaseReturnDetails, new JsonSerializerOptions { WriteIndented = true })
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

        public async Task UpdateAsync(PurchaseReturn entity)
        {
            // BETTER: Use Command DTO for maintainability

            // Serialize details to JSON
            var detailsJson = JsonSerializer.Serialize(
                entity.PurchaseReturnDetails.Select(d => new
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
            var command = new UpdateCommand
            {
                Description = entity.Description,
                PurchaseReceiptID = entity.PurchaseReturnID,
                PurchaseReceiptNo = entity.PurchaseReturnNo,
                LocationID = entity.LocationID,
                LocationCode = entity.LocationCode,
                LocationName = entity.LocationName,
                SupplierID = entity.SupplierID,
                SupplierCode = entity.SupplierCode,
                SupplierName = entity.SupplierName,
                ReturnDate = entity.ReturnDate,
                Status = entity.Status,
                UpdatedBy = entity.CreatedBy,
                DetailsJSON = detailsJson,
                TaxAmount = entity.TaxAmount,
                TaxAmountInPercent = entity.TaxAmountInPercent,
                ShippingCost = entity.ShippingCost,
                OtherCost = entity.OtherCost
            };

            // Execute stored procedure
            await _context.Database.ExecuteSqlRawAsync(
                @"EXEC sp_UpdatePurchaseReturn
                     @TaxAmount, @TaxAmountInPercent, @ShippingCost, @OtherCost, @Description,
                     @PurchaseReturnID, @SupplierID, @OrderDate, @Status, @UpdatedBy, @DetailsJSON",
                command.ToSqlParameters()
            );
        }

        public async Task DeleteAsync(PurchaseReturn entity)
        {
            _context.PurchaseReturns.Remove(entity);
            await _context.SaveChangesAsync();
        }

        public async Task<bool> ExistsByNoAsync(string purchaseReturnNo, int? excludeId = null)
        {
            var query = _context.PurchaseReturns.Where(pr => pr.PurchaseReturnNo == purchaseReturnNo);

            if (excludeId.HasValue)
            {
                query = query.Where(pr => pr.PurchaseReturnID != excludeId.Value);
            }

            return await query.AnyAsync();
        }
    }
}

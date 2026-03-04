using JC.Server.Data;
using JC.Server.Models;
using Microsoft.EntityFrameworkCore;
using System.Text.Json;
using System.Text.Json.Serialization;
using static JC.Server.Data.GenericClass;

namespace JC.Server.Modules.PurchaseReceipts
{
    public class PurchaseReceiptRepository : IPurchaseReceiptRepository
    {
        protected readonly AppDbContext _context;
        private readonly ILogger<PurchaseReceiptRepository> _logger;

        public PurchaseReceiptRepository(AppDbContext context, ILogger<PurchaseReceiptRepository> logger)
        {
            _context = context;
            _logger = logger;
        }

        public async Task<IEnumerable<PurchaseReceipt>> GetAllAsync()
        {
            var query = await _context.PurchaseReceipts.AsNoTracking().ToListAsync();
            return query;
        }

        public async Task<PaginationResult<PurchaseReceipt>> GetByPageAsync(
            int page, int pageSize, string? searchTerm,
            int? supplierID, string? status,
            DateTime? dateFrom, DateTime? dateTo
            )
        {
            var query = _context.PurchaseReceipts.AsNoTracking().AsQueryable();

            if (dateFrom.HasValue && dateTo.HasValue)
            {
                query = query.Where(q => q.ReceiptDate >= dateFrom.Value && q.ReceiptDate <= dateTo.Value);
            }
            else if (dateFrom.HasValue)
            {
                query = query.Where(q => q.ReceiptDate >= dateFrom.Value);
            }
            else if (dateTo.HasValue)
            {
                query = query.Where(q => q.ReceiptDate <= dateTo.Value);
            }

            if (supplierID.GetValueOrDefault() > 0)
            {
                query = query.Where(q => q.SupplierID == supplierID);
            }

            if (!string.IsNullOrWhiteSpace(status))
            {
                query = query.Where(q => q.Status == status);
            }

            if (!string.IsNullOrWhiteSpace(searchTerm))
            {
                query = query.Where(q => q.PurchaseReceiptNo.Contains(searchTerm) || q.PurchaseOrderNo.Contains(searchTerm));
            }

            var countfinalquery = await query.CountAsync();

            var finalquery = await query
                                    .Include(a => a.Supplier)
                                    .OrderByDescending(a => a.PurchaseReceiptNo)
                                    .Skip((page - 1) * pageSize).Take(pageSize)
                                    .ToListAsync();

            return new PaginationResult<PurchaseReceipt>
            {
                TotalCount = countfinalquery,
                Items = finalquery
            };
        }

        public async Task<PurchaseReceipt?> GetByIdAsync(int id)
        {
            var query = await _context.PurchaseReceipts
                .Include(a => a.Supplier)
                .Include(a => a.Location)
                .Include(a => a.PurchaseReceiptDetails)
                    .ThenInclude(a => a.Product)
                .FirstOrDefaultAsync(q => q.PurchaseReceiptID == id);
            return query;
        }

        public async Task AddAsync(PurchaseReceipt entity)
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
                entity.PurchaseReceiptDetails.Select(d => new
                {
                    productID = d.ProductID,
                    productCode = d.ProductCode,
                    productName = d.ProductName,
                    uomReceiptID = d.UoMReceiptID,
                    uomReceiptCode = d.UoMReceiptCode,
                    uomReceiptName = d.UoMReceiptName,
                    conversionFactor = d.ConversionFactor,
                    qtyReceipt = d.QtyReceipt,
                    qtyReceiptBase = d.QtyReceiptBase,
                    qtyRejected = d.QtyRejected,
                    qtyRejectedBase = d.QtyRejectedBase,
                    pricePerUoM = d.PricePerUoM
                })
            );

            // Create command with type-safe properties
            var command = new CreateCommand
            {
                DeliveryOrderNo = entity.DeliveryOrderNo,
                PurchaseOrderID = entity.PurchaseOrderID,
                PurchaseOrderNo = entity.PurchaseOrderNo,
                LocationID = entity.LocationID,
                LocationCode = entity.LocationCode,
                LocationName = entity.LocationName,
                SupplierID = entity.SupplierID,
                SupplierCode = entity.SupplierCode,
                SupplierName = entity.SupplierName,
                ReceiptDate = entity.ReceiptDate,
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
                    @"EXEC sp_PurchaseReceipt 
                         @DeliveryOrderNo, @PurchaseOrderID, @PurchaseOrderNo, @LocationID, @LocationCode, @LocationName,
                         @SupplierID, @SupplierCode, @SupplierName, @ReceiptDate, @Status, @CreatedBy, @DetailsJSON, 
                         @PurchaseReceiptID OUTPUT, @PurchaseReceiptNo OUTPUT",
                    parameters
                );

                // Update command with output values
                command.SetOutputValues(parameters);

                // Set the generated values back to entity
                entity.PurchaseReceiptID = command.PurchaseReceiptID!.Value;
                entity.PurchaseReceiptNo = command.PurchaseReceiptNo!;

                // Log success (application level)
                _logger.LogInformation(
                    "PurchaseReceipt created successfully. No: {No}, ID: {ID}",
                    entity.PurchaseReceiptNo, entity.PurchaseReceiptID
                );

                // Reload entity with includes to populate navigation properties
                var reloaded = await GetByIdAsync(entity.PurchaseReceiptID);
                if (reloaded != null)
                {
                    entity.Supplier = reloaded.Supplier;
                    entity.PurchaseReceiptDetails = reloaded.PurchaseReceiptDetails;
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
                    "Failed to create PurchaseReceipt. Supplier: {SupplierId}, ReceiptDate: {ReceiptDate}, Status: {Status}, CreatedBy: {CreatedBy}, Details: {Details}",
                    entity.SupplierID, entity.ReceiptDate, entity.Status, entity.CreatedBy, JsonSerializer.Serialize(entity.PurchaseReceiptDetails, new JsonSerializerOptions { WriteIndented = true })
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

        public async Task UpdateAsync(PurchaseReceipt entity)
        {
            // BETTER: Use Command DTO for maintainability

            // Serialize details to JSON
            var detailsJson = JsonSerializer.Serialize(
                entity.PurchaseReceiptDetails.Select(d => new
                {
                    productID = d.ProductID,
                    productCode = d.ProductCode,
                    productName = d.ProductName,
                    uomReceiptID = d.UoMReceiptID,
                    uomReceiptCode = d.UoMReceiptCode,
                    uomReceiptName = d.UoMReceiptName,
                    conversionFactor = d.ConversionFactor,
                    qtyReceipt = d.QtyReceipt,
                    qtyReceiptBase = d.QtyReceiptBase,
                    qtyRejected = d.QtyRejected,
                    qtyRejectedBase = d.QtyRejectedBase,
                    pricePerUoM = d.PricePerUoM
                })
            );

            // Create command with type-safe properties
            var command = new UpdateCommand
            {
                DeliveryOrderNo = entity.DeliveryOrderNo,
                PurchaseOrderID = entity.PurchaseOrderID,
                PurchaseOrderNo = entity.PurchaseOrderNo,
                LocationID = entity.LocationID,
                LocationCode = entity.LocationCode,
                LocationName = entity.LocationName,
                SupplierID = entity.SupplierID,
                SupplierCode = entity.SupplierCode,
                SupplierName = entity.SupplierName,
                ReceiptDate = entity.ReceiptDate,
                Status = entity.Status,
                UpdatedBy = entity.UpdatedBy,
                DetailsJSON = detailsJson
            };

            // Execute stored procedure
            await _context.Database.ExecuteSqlRawAsync(
                @"EXEC sp_UpdatePurchaseOrder 
                     @PurchaseOrderID, @PurchaseOrderTypeID, @SupplierID, @OrderDate, @Status, @UpdatedBy, @DetailsJSON",
                command.ToSqlParameters()
            );
        }

        public async Task DeleteAsync(PurchaseReceipt entity)
        {
            _context.PurchaseReceipts.Remove(entity);
            await _context.SaveChangesAsync();
        }

        public async Task<bool> ExistsByNoAsync(string purchaseReceiptNo, int? excludeId = null)
        {
            var query = _context.PurchaseReceipts.Where(pr => pr.PurchaseReceiptNo == purchaseReceiptNo);

            if (excludeId.HasValue)
            {
                query = query.Where(pr => pr.PurchaseReceiptID != excludeId.Value);
            }

            return await query.AnyAsync();
        }

        public async Task<IEnumerable<PurchaseReceipt>> GetAvailableGRNsAsync()
        {
            var query = await _context.PurchaseReceipts
                                .Include(a => a.PurchaseReceiptDetails)
                                .ToListAsync();
            return query;
        }
    }
}

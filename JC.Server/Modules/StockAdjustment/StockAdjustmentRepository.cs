using JC.Server.Data;
using JC.Server.Models;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using Serilog.Core;
using System.Text.Json;
using static JC.Server.Data.GenericClass;

namespace JC.Server.Modules.StockAdjustments
{
    public class StockAdjustmentRepository : IStockAdjustmentRepository
    {
        protected readonly AppDbContext _context;
        private readonly ILogger<StockAdjustmentRepository> _logger;

        public StockAdjustmentRepository(AppDbContext context, ILogger<StockAdjustmentRepository> logger)
        {
            _context = context;
            _logger = logger;
        }

        public async Task<IEnumerable<StockAdjustment>> GetAllAsync()
        {
            var query = await _context.StockAdjustments.AsNoTracking().ToListAsync();
            return query;
        }

        public async Task<PaginationResult<StockAdjustment>> GetByPageAsync(
            int page, int pageSize, string? searchTerm,
            int? locationID, DateTime? dateFrom, DateTime? dateTo
            )
        {
            var query = _context.StockAdjustments.AsNoTracking().AsQueryable();

            if (dateFrom.HasValue && dateTo.HasValue)
            {
                query = query.Where(q => q.CreatedAt >= dateFrom.Value && q.CreatedAt <= dateTo.Value);
            }
            else if (dateFrom.HasValue)
            {
                query = query.Where(q => q.CreatedAt >= dateFrom.Value);
            }
            else if (dateTo.HasValue)
            {
                query = query.Where(q => q.CreatedAt <= dateTo.Value);
            }

            if (locationID.GetValueOrDefault() > 0)
            {
                query = query.Where(q => q.LocationID == locationID);
            }

            if (!string.IsNullOrWhiteSpace(searchTerm))
            {
                query = query.Where(q => q.StockAdjustmentNo.Contains(searchTerm));
            }

            var countfinalquery = await query.CountAsync();

            var finalquery = await query
                                    .Include(a => a.Location)
                                    .OrderByDescending(a => a.StockAdjustmentNo)
                                    .Skip((page - 1) * pageSize).Take(pageSize)
                                    .ToListAsync();

            return new PaginationResult<StockAdjustment>
            {
                TotalCount = countfinalquery,
                Items = finalquery
            };
        }

        public async Task<StockAdjustment?> GetByIdAsync(int id)
        {
            var query = await _context.StockAdjustments
                .Include(a => a.Location)
                .Include(a => a.StockAdjustmentDetails)
                    .ThenInclude(a => a.Product)
                .FirstOrDefaultAsync(q => q.StockAdjustmentID == id);
            return query;
        }

        public async Task AddAsync(StockAdjustment entity)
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
                entity.StockAdjustmentDetails.Select(d => new
                {
                    productID = d.ProductID,
                    productCode = d.ProductCode,
                    productName = d.ProductName,
                    qtyBase = d.QtyBase
                })
            );

            // Create command with type-safe properties
            var command = new CreateCommand
            {
                LocationID = entity.LocationID,
                LocationCode = entity.LocationCode,
                LocationName = entity.LocationName,
                ReasonID = entity.ReasonID,
                ReasonCode = entity.ReasonCode,
                ReasonName = entity.ReasonName,
                Description = entity.Description,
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
                    @"EXEC sp_StockAdjustment 
                         @LocationID, @LocationCode, @LocationName,
                         @ReasonID, @ReasonCode, @ReasonName, @Description, 
                         @CreatedBy, @DetailsJSON, 
                         @StockAdjustmentID OUTPUT, @StockAdjustmentNo OUTPUT",
                    parameters
                );

                // Update command with output values
                command.SetOutputValues(parameters);

                // Set the generated values back to entity
                entity.StockAdjustmentID = command.StockAdjustmentID!.Value;
                entity.StockAdjustmentNo = command.StockAdjustmentNo!;

                // Log success (application level)
                _logger.LogInformation(
                    "StockAdjustment created successfully. No: {No}, ID: {ID}",
                    entity.StockAdjustmentNo, entity.StockAdjustmentID
                );

                // Reload entity with includes to populate navigation properties
                var reloaded = await GetByIdAsync(entity.StockAdjustmentID);
                if (reloaded != null)
                {
                    entity.Location = reloaded.Location;
                    entity.StockAdjustmentDetails = reloaded.StockAdjustmentDetails;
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
                    "Failed to create StockAdjustment. Location: {SupplierId}, CreateDate: {CreateDate}, CreatedBy: {CreatedBy}, Details: {Details}",
                    entity.LocationID, entity.CreatedAt, entity.CreatedBy, JsonSerializer.Serialize(entity.StockAdjustmentDetails, new JsonSerializerOptions { WriteIndented = true })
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

        public async Task UpdateAsync(StockAdjustment entity)
        {
            // BETTER: Use Command DTO for maintainability

            // Serialize details to JSON
            var detailsJson = JsonSerializer.Serialize(
                entity.StockAdjustmentDetails.Select(d => new
                {
                    stockAdjustmentDetailID = d.StockAdjustmentDetailID,
                    stockAdjustmentID = d.StockAdjustmentID,
                    productID = d.ProductID,
                    productCode = d.ProductCode,
                    productName = d.ProductName,
                    qtyBase = d.QtyBase
                })
            );

            // Create command with type-safe properties
            var command = new UpdateCommand
            {
                LocationID = entity.LocationID,
                LocationCode = entity.LocationCode,
                LocationName = entity.LocationName,
                ReasonID = entity.ReasonID,
                ReasonCode = entity.ReasonCode,
                ReasonName = entity.ReasonName,
                Description = entity.Description,
                CreatedAt = entity.CreatedAt,
                UpdatedBy = entity.CreatedBy,
                DetailsJSON = detailsJson
            };

            // Execute stored procedure
            await _context.Database.ExecuteSqlRawAsync(
                @"EXEC sp_UpdatePurchaseOrder 
                     @PurchaseOrderID, @PurchaseOrderTypeID, @SupplierID, @OrderDate, @Status, @UpdatedBy, @DetailsJSON",
                command.ToSqlParameters()
            );
        }

        public async Task DeleteAsync(StockAdjustment entity)
        {
            _context.StockAdjustments.Remove(entity);
            await _context.SaveChangesAsync();
        }

        public async Task<bool> ExistsByNoAsync(string stockAdjustmentNo, int? excludeId = null)
        {
            var query = _context.StockAdjustments.Where(sa => sa.StockAdjustmentNo == stockAdjustmentNo);

            if (excludeId.HasValue)
            {
                query = query.Where(pr => pr.StockAdjustmentID != excludeId.Value);
            }

            return await query.AnyAsync();
        }
    }
}

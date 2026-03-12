using JC.Server.Data;
using JC.Server.Models;
using JC.Server.Shared.Classes;
using JC.Server.Shared.DTOs;
using Microsoft.EntityFrameworkCore;
using System.Text.Json;
using static JC.Server.Shared.DTOs.Pagination;

namespace JC.Server.Modules.Stock.StockOpnames
{
    public class StockOpnameRepository : IStockOpnameRepository
    {
        protected readonly AppDbContext _context;
        private readonly SqlAction _sqlAction;
        private readonly ILogger<StockOpnameRepository> _logger;

        public StockOpnameRepository(
            AppDbContext context,
            SqlAction sqlAction,
            ILogger<StockOpnameRepository> logger
            )
        {
            _context = context;
            _sqlAction = sqlAction;
            _logger = logger;
        }

        public async Task<IEnumerable<StockOpname>> GetAllAsync()
        {
            var query = await _context.StockOpnames.AsNoTracking().ToListAsync();
            return query;
        }

        public async Task<PaginationResult<StockOpname>> GetByPageAsync(
            int page, int pageSize, string? searchTerm,
            int? locationID, DateTime? dateFrom, DateTime? dateTo
            )
        {
            var query = _context.StockOpnames.AsNoTracking().AsQueryable();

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
                query = query.Where(q => q.StockOpnameNo.Contains(searchTerm));
            }

            var countfinalquery = await query.CountAsync();

            var finalquery = await query
                                    .Include(a => a.Location)
                                    .OrderByDescending(a => a.StockOpnameNo)
                                    .Skip((page - 1) * pageSize).Take(pageSize)
                                    .ToListAsync();

            return new PaginationResult<StockOpname>
            {
                TotalCount = countfinalquery,
                Items = finalquery
            };
        }

        public async Task<StockOpname?> GetByIdAsync(int id)
        {
            var query = await _context.StockOpnames
                .Include(a => a.Location)
                .Include(a => a.StockOpnameDetails)
                    .ThenInclude(a => a.Product)
                .FirstOrDefaultAsync(q => q.StockOpnameID == id);
            return query;
        }

        public async Task AddAsync(StockOpname entity)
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
                entity.StockOpnameDetails.Select(d => new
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
                //Description = entity.Description,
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
                    @"EXEC sp_StockOpname 
                         @LocationID, @LocationCode, @LocationName,
                         @ReasonID, @ReasonCode, @ReasonName, @Description, 
                         @CreatedBy, @DetailsJSON, 
                         @StockAdjustmentID OUTPUT, @StockAdjustmentNo OUTPUT",
                    parameters
                );

                // Update command with output values
                command.SetOutputValues(parameters);

                // Set the generated values back to entity
                entity.StockOpnameID = command.StockOpnameID!.Value;
                entity.StockOpnameNo = command.StockOpnameNo!;

                // Log success (application level)
                _logger.LogInformation(
                    "StockOpname created successfully. No: {No}, ID: {ID}",
                    entity.StockOpnameNo, entity.StockOpnameID
                );

                // Reload entity with includes to populate navigation properties
                var reloaded = await GetByIdAsync(entity.StockOpnameID);
                if (reloaded != null)
                {
                    entity.Location = reloaded.Location;
                    entity.StockOpnameDetails = reloaded.StockOpnameDetails;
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
                    "Failed to create StockOpname. Location: {SupplierId}, CreateDate: {CreateDate}, CreatedBy: {CreatedBy}, Details: {Details}",
                    entity.LocationID, entity.CreatedAt, entity.CreatedBy, JsonSerializer.Serialize(entity.StockOpnameDetails, new JsonSerializerOptions { WriteIndented = true })
                );

                // DocumentCreationAudit table already logged (by SP):
                // - Business audit trail
                // - Who/When/What
                // - For compliance/finance

                // Both logs serve different purposes:
                // - Application log: Technical debugging (developers)
                // - Audit table: Business compliance (auditors)

                throw new InvalidOperationException("Failed to save Stock Adjustment. Please contact administrator.");
            }
        }

        public async Task VoidAsync(int id, VoidRequest dto)
        {
            await _sqlAction.VoidAsync(
                module: "StockOpname",
                spName: "sp_VoidStockOpname",
                id: id,
                dto: dto
            );
        }

        public async Task<bool> ExistsByNoAsync(string stockOpnameNo, int? excludeId = null)
        {
            var query = _context.StockOpnames.Where(sa => sa.StockOpnameNo == stockOpnameNo);

            if (excludeId.HasValue)
            {
                query = query.Where(pr => pr.StockOpnameID != excludeId.Value);
            }

            return await query.AnyAsync();
        }
    }
}

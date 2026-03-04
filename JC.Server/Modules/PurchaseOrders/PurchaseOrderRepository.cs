using JC.Server.Data;
using JC.Server.Models;
using Microsoft.EntityFrameworkCore;
using System.Text.Json;
using static JC.Server.Data.GenericClass;

namespace JC.Server.Modules.PurchaseOrders
{
    public class PurchaseOrderRepository : IPurchaseOrderRepository
    {
        protected readonly AppDbContext _context;
        private readonly ILogger<PurchaseOrderRepository> _logger;
        
        public PurchaseOrderRepository(AppDbContext context, ILogger<PurchaseOrderRepository> logger)
        {
            _context = context;
            _logger = logger;
        }

        public async Task<IEnumerable<PurchaseOrder>> GetAllAsync()
        {
            var purchaseOrders = await _context.PurchaseOrders
                .Include(po => po.Supplier)
                .Include(po => po.PurchaseOrderType)
                .Include(po => po.PurchaseOrderDetails)
                    .ThenInclude(pod => pod.Product)
                .OrderByDescending(po => po.CreatedAt)
                .ToListAsync();
            return purchaseOrders;
        }

        public async Task<PaginationResult<PurchaseOrder>> GetByPageAsync(
            int page, int pageSize, string? searchTerm,
            int? POTypeID, int? supplierID, string? status,
            DateTime? dateFrom, DateTime? dateTo
            )
        {
            var query = _context.PurchaseOrders
                .Include(po => po.Supplier)
                .Include(po => po.PurchaseOrderType)
                .Include(po => po.PurchaseOrderDetails)
                    .ThenInclude(pod => pod.Product)
                .OrderByDescending(po => po.PurchaseOrderNo)
                .AsQueryable();

            if (dateFrom.HasValue && dateTo.HasValue)
            {
                query = query.Where(po => po.OrderDate >= dateFrom.Value && po.OrderDate <= dateTo.Value);
            }
            else if (dateFrom.HasValue)
            {
                query = query.Where(po => po.OrderDate >= dateFrom.Value);
            }
            else if (dateTo.HasValue)
            {
                query = query.Where(po => po.OrderDate <= dateTo.Value);
            }

            if (POTypeID >= 0)
            {
                query = query.Where(po => po.PurchaseOrderTypeID == POTypeID);
            }

            if (supplierID.GetValueOrDefault() > 0)
            {
                query = query.Where(po => po.SupplierID == supplierID);
            }

            if (!string.IsNullOrWhiteSpace(status))
            {
                query = query.Where(po => po.Status == status);
            }

            if (!string.IsNullOrWhiteSpace(searchTerm))
            {
                query = query.Where(po => po.PurchaseOrderNo.Contains(searchTerm));
            }

            var countfinalquery = await query.CountAsync();

            var finalquery = await query.Skip((page - 1) * pageSize).Take(pageSize).ToListAsync();

            return new PaginationResult<PurchaseOrder>
            {
                TotalCount = countfinalquery,
                Items = finalquery
            };
        }

        public async Task<PurchaseOrder?> GetByIdAsync(int id)
        {
            var purchaseOrder = await _context.PurchaseOrders
                .Include(po => po.Supplier)
                .Include(po => po.PurchaseOrderType)
                .Include(po => po.PurchaseOrderDetails)
                    .ThenInclude(pod => pod.Product)
                .FirstOrDefaultAsync(po => po.PurchaseOrderID == id);
            return purchaseOrder;
        }

        public async Task AddAsync(PurchaseOrder entity)
        {
            // PRODUCTION READY: Use SP with built-in audit logging
            // Audit log will capture:
            // - Who tried to create Transaction
            // - When it was attempted
            // - Whether it succeeded or failed
            // - Error details if failed
            // - Request data for debugging
            
            // Serialize details to JSON
            var detailsJson = System.Text.Json.JsonSerializer.Serialize(
                entity.PurchaseOrderDetails.Select(d => new
                {
                    productID = d.ProductID,
                    productCode = d.ProductCode,
                    productName = d.ProductName,
                    uomOrderID = d.UoMOrderID,
                    uomOrderCode = d.UoMOrderCode,
                    uomOrderName = d.UoMOrderName,
                    conversionFactor = d.ConversionFactor,
                    qtyOrder = d.QtyOrder,
                    qtyOrderBase = d.QtyOrderBase,
                    pricePerOrder = d.PricePerUoM
                })
            );
            
            // Create command with type-safe properties
            var command = new CreatePurchaseOrderCommand
            {
                SupplierID = entity.SupplierID,
                SupplierCode = entity.SupplierCode,
                SupplierName = entity.SupplierName,
                PurchaseOrderTypeID = entity.PurchaseOrderTypeID,
                PurchaseOrderTypeCode = entity.PurchaseOrderTypeCode,
                PurchaseOrderTypeName = entity.PurchaseOrderTypeName,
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
                    @"EXEC sp_PurchaseOrder 
                        @SupplierID, @SupplierCode, @SupplierName, @PurchaseOrderTypeID, @PurchaseOrderTypeCode, @PurchaseOrderTypeName, @OrderDate, @Status, @CreatedBy, @DetailsJSON, 
                        @PurchaseOrderID OUTPUT, @PurchaseOrderNo OUTPUT",
                    parameters
                );
                
                // Update command with output values
                command.SetOutputValues(parameters);
                
                // Set the generated values back to entity
                entity.PurchaseOrderID = command.PurchaseOrderID!.Value;
                entity.PurchaseOrderNo = command.PurchaseOrderNo!;
                
                // Log success (application level)
                _logger.LogInformation(
                    "PurchaseOrder created successfully. No: {PONo}, ID: {POID}",
                    entity.PurchaseOrderNo, entity.PurchaseOrderID
                );
                
                // Reload entity with includes to populate navigation properties
                var reloaded = await GetByIdAsync(entity.PurchaseOrderID);
                if (reloaded != null)
                {
                    entity.Supplier = reloaded.Supplier;
                    entity.PurchaseOrderDetails = reloaded.PurchaseOrderDetails;
                }
            }
            catch (Exception ex)
            {
                // IMPORTANT: Log to application log (MongoDB/file) for technical debugging
                // This is DIFFERENT from DocumentCreationAudit table (business audit)
                
                // Application log captures:
                // - Full stack trace
                // - Exception details
                // - Request context
                // - For developer debugging
                _logger.LogError(ex,
                    "Failed to create PurchaseOrder. Supplier: {SupplierId}, OrderDate: {OrderDate}, Status: {Status}, CreatedBy: {CreatedBy}, Details: {Details}",
                    entity.SupplierID, entity.OrderDate, entity.Status, entity.CreatedBy, JsonSerializer.Serialize(entity.PurchaseOrderDetails, new JsonSerializerOptions { WriteIndented = true })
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

        public async Task UpdateAsync(PurchaseOrder entity)
        {
            // BETTER: Use Command DTO for maintainability
            
            // Serialize details to JSON
            var detailsJson = System.Text.Json.JsonSerializer.Serialize(
                entity.PurchaseOrderDetails.Select(d => new
                {
                    productID = d.ProductID,
                    qtyOrderedBase = d.QtyOrderBase,
                    pricePerOrder = d.PricePerUoM
                })
            );
            
            // Create command with type-safe properties
            var command = new UpdatePurchaseOrderCommand
            {
                PurchaseOrderID = entity.PurchaseOrderID,
                SupplierID = entity.SupplierID,
                PurchaseOrderTypeID = entity.PurchaseOrderTypeID,
                OrderDate = entity.OrderDate,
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

        public async Task DeleteAsync(PurchaseOrder entity)
        {
            _context.PurchaseOrders.Remove(entity);
            await _context.SaveChangesAsync();
        }

        public async Task<bool> ExistsByNoAsync(string purchaseOrderNo, int? excludeId = null)
        {
            var query = _context.PurchaseOrders.Where(po => po.PurchaseOrderNo == purchaseOrderNo);
            
            if (excludeId.HasValue)
            {
                query = query.Where(po => po.PurchaseOrderID != excludeId.Value);
            }
            
            return await query.AnyAsync();
        }

        public async Task<IEnumerable<PurchaseOrder>> GetAvailablePOsAsync()
        {
            var query = await _context.PurchaseOrders
                                .Include(a => a.PurchaseOrderDetails)
                                .Where(a =>
                                (a.Status == AppEnum.StatusDocument.Approved.ToString()
                                    || a.Status == AppEnum.StatusDocument.Partial.ToString())
                                && a.PurchaseOrderDetails.Any(x => x.QtyReceipt < x.QtyOrder)
                                )
                                .ToListAsync();
            return query;
        }
    }
}
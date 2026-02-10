using JC.Server.Models;
using JC.Server.Services;

namespace JC.Server.Modules.PurchaseOrders
{
    public class PurchaseOrderService : IPurchaseOrderService
    {
        private readonly IPurchaseOrderRepository _repo;
        private readonly ICurrentUserService _currentUser;

        public PurchaseOrderService(IPurchaseOrderRepository repo, ICurrentUserService currentUser)
        {
            _repo = repo;
            _currentUser = currentUser;
        }

        public async Task<IEnumerable<PurchaseOrderDto>> GetAllAsync()
        {
            var purchaseOrders = await _repo.GetAllAsync();
            return purchaseOrders.Select(MapToDto);
        }

        public async Task<PurchaseOrderDto?> GetByIdAsync(int id)
        {
            var purchaseOrder = await _repo.GetByIdAsync(id);
            if (purchaseOrder == null) return null;
            return MapToDto(purchaseOrder);
        }

        public async Task<PurchaseOrderDto> CreateAsync(CreatePurchaseOrderDto dto)
        {
            // No need to generate PO Number here anymore!
            // The stored procedure will handle it in ONE atomic transaction
            // This prevents race condition even with 5 concurrent clients
            
            var now = DateTime.UtcNow;
            var currentUserName = _currentUser.GetCurrentUserName();

            // Note: We don't calculate total amount here either
            // The SP will calculate it from the details JSON
            var purchaseOrder = new PurchaseOrder
            {
                // PurchaseOrderNo will be set by SP
                SupplierID = dto.SupplierID,
                PurchaseOrderTypeID = dto.PurchaseOrderTypeID,
                OrderDate = dto.OrderDate,
                TotalAmount = 0, // Will be calculated by SP
                Status = dto.Status,
                CreatedAt = now,
                CreatedBy = currentUserName,
                UpdatedAt = now,
                UpdatedBy = currentUserName,
                PurchaseOrderDetails = dto.Details.Select(d => new PurchaseOrderDetail
                {
                    ProductID = d.ProductID,
                    QtyOrderedBase = d.QtyOrderedBase,
                    PricePerUnit = d.PricePerUnit
                }).ToList()
            };

            // SP will:
            // 1. Generate PO Number (with lock)
            // 2. Calculate Total Amount
            // 3. Insert Master
            // 4. Insert Details
            // All in ONE atomic transaction!
            await _repo.AddAsync(purchaseOrder);

            return MapToDto(purchaseOrder);
        }

        public async Task UpdateAsync(int id, UpdatePurchaseOrderDto dto)
        {
            var purchaseOrder = await _repo.GetByIdAsync(id);
            if (purchaseOrder == null) throw new KeyNotFoundException("Purchase Order not found");

            var currentUserName = _currentUser.GetCurrentUserName();

            // No need to calculate total amount here
            // The SP will calculate it from the details JSON
            purchaseOrder.SupplierID = dto.SupplierID;
            purchaseOrder.PurchaseOrderTypeID = dto.PurchaseOrderTypeID;
            purchaseOrder.OrderDate = dto.OrderDate;
            purchaseOrder.Status = dto.Status;
            purchaseOrder.UpdatedAt = DateTime.UtcNow;
            purchaseOrder.UpdatedBy = currentUserName;

            // Update details
            purchaseOrder.PurchaseOrderDetails = dto.Details.Select(d => new PurchaseOrderDetail
            {
                PurchaseOrderDetailID = d.PurchaseOrderDetailID ?? 0,
                PurchaseOrderID = id,
                ProductID = d.ProductID,
                QtyOrderedBase = d.QtyOrderedBase,
                PricePerUnit = d.PricePerUnit
            }).ToList();

            // SP will:
            // 1. Calculate Total Amount
            // 2. Update Master
            // 3. Delete old details
            // 4. Insert new details
            // All in ONE atomic transaction!
            await _repo.UpdateAsync(purchaseOrder);
        }

        public async Task DeleteAsync(int id)
        {
            var purchaseOrder = await _repo.GetByIdAsync(id);
            if (purchaseOrder == null) throw new KeyNotFoundException("Purchase Order not found");

            await _repo.DeleteAsync(id);
        }

        private static PurchaseOrderDto MapToDto(PurchaseOrder po)
        {
            return new PurchaseOrderDto
            {
                PurchaseOrderID = po.PurchaseOrderID,
                PurchaseOrderNo = po.PurchaseOrderNo,
                SupplierID = po.SupplierID,
                SupplierName = po.Supplier?.SupplierName ?? string.Empty,
                PurchaseOrderTypeID = po.PurchaseOrderTypeID,
                PurchaseOrderTypeName = po.PurchaseOrderType?.PurchaseOrderTypeName ?? string.Empty,
                OrderDate = po.OrderDate,
                TotalAmount = po.TotalAmount,
                Status = po.Status,
                CreatedAt = po.CreatedAt,
                CreatedBy = po.CreatedBy,
                UpdatedAt = po.UpdatedAt,
                UpdatedBy = po.UpdatedBy,
                Details = po.PurchaseOrderDetails?.Select(d => new PurchaseOrderDetailDto
                {
                    PurchaseOrderDetailID = d.PurchaseOrderDetailID,
                    PurchaseOrderID = d.PurchaseOrderID,
                    ProductID = d.ProductID,
                    ProductName = d.Product?.ProductName ?? string.Empty,
                    QtyOrderedBase = d.QtyOrderedBase,
                    PricePerUnit = d.PricePerUnit,
                    SubTotal = d.QtyOrderedBase * d.PricePerUnit
                }).ToList() ?? new List<PurchaseOrderDetailDto>()
            };
        }
    }
}

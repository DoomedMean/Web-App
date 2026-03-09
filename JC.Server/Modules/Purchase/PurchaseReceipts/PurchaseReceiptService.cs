using JC.Server.Models;
using JC.Server.Modules.Master.Locations;
using JC.Server.Modules.Master.Products;
using JC.Server.Modules.Master.Suppliers;
using JC.Server.Modules.Purchase.PurchaseOrders;
using JC.Server.Services;
using JC.Server.Shared.Classes;
using JC.Server.Shared.DTOs;
using static JC.Server.Shared.DTOs.Pagination;

namespace JC.Server.Modules.Purchase.PurchaseReceipts
{
    public class PurchaseReceiptService : IPurchaseReceiptService
    {
        private readonly IPurchaseReceiptRepository _repo;
        private readonly IPurchaseOrderRepository _purchaseOrderRepo;
        private readonly IProductRepository _productRepo;
        private readonly ISupplierRepository _supplierRepo;
        private readonly ILocationRepository _locationRepo;
        private readonly ICurrentUserService _currentUser;

        public PurchaseReceiptService(
            IPurchaseReceiptRepository repo,
            IPurchaseOrderRepository purchaseOrderRepo,
            IProductRepository productRepo,
            ISupplierRepository supplierRepo,
            ILocationRepository locationRepo,
            ICurrentUserService currentUser)
        {
            _repo = repo;
            _purchaseOrderRepo = purchaseOrderRepo;
            _productRepo = productRepo;
            _supplierRepo = supplierRepo;
            _locationRepo = locationRepo;
            _currentUser = currentUser;
        }

        public async Task<IEnumerable<PurchaseReceiptDto>> GetAllAsync()
        {
            var entity = await _repo.GetAllAsync();
            return entity.Select(MapToDto);
        }

        public async Task<PaginationResult<PurchaseReceiptDto>> GetByPageAsync(PurchaseReceiptFilterRequest request)
        {
            var entity = await _repo.GetByPageAsync(
                request.Page, request.PageSize, request.SearchTerm,
                request.SupplierID, request.Status,
                request.ReceiptDateFrom, request.ReceiptDateTo);
            return new PaginationResult<PurchaseReceiptDto>
            {
                Items = entity.Items.Select(MapToDto).ToList(),
                TotalCount = entity.TotalCount,
                Page = entity.Page,
                PageSize = entity.PageSize
            };
        }

        public async Task<PurchaseReceiptDto?> GetByIdAsync(int id)
        {
            var entity = await _repo.GetByIdAsync(id);
            if (entity == null) return null;
            return MapToDto(entity);
        }

        public async Task<PurchaseReceiptDto> CreateAsync(CreatePurchaseReceiptDto dto)
        {
            // No need to generate Transaction Number here anymore!
            // The stored procedure will handle it in ONE atomic transaction
            // This prevents race condition even with 5 concurrent clients

            var now = DateTime.UtcNow;
            var currentUserName = _currentUser.GetCurrentUserName();

            var po = await _purchaseOrderRepo.GetByIdAsync(dto.PurchaseOrderID);
            if (po == null)
                throw new KeyNotFoundException($"Purchase Order {dto.PurchaseOrderID} not found");

            var location = await _locationRepo.GetByIdAsync(dto.LocationID);
            if (location == null)
                throw new KeyNotFoundException($"Location {dto.LocationID} not found");

            var supplier = await _supplierRepo.GetByIdAsync(dto.SupplierID);
            if (supplier == null)
                throw new KeyNotFoundException($"Supplier {dto.SupplierID} not found");

            var details = new List<PurchaseReceiptDetail>();

            foreach (var d in dto.Details)
            {
                // Await conversion factor dari repository
                var product = await _productRepo.GetByIdAsync(d.ProductID);

                if (product == null)
                    throw new KeyNotFoundException($"Product {d.ProductID} not found");

                var productuom = product.ProductUoMs.FirstOrDefault(p => p.ProductID == d.ProductID && p.UomID == d.UomReceiptID);
                if (productuom == null)
                    throw new KeyNotFoundException($"Product {d.ProductID} with UomID: {d.UomReceiptID} not found");

                if (d.QtyReceipt <= 0)
                    continue;

                details.Add(new PurchaseReceiptDetail
                {
                    ProductID = d.ProductID,
                    ProductCode = product.ProductCode,
                    ProductName = product.ProductName,
                    UoMReceiptID = d.UomReceiptID,
                    UoMReceiptCode = productuom.Uom.UomCode,
                    UoMReceiptName = productuom.Uom.UomName,
                    ConversionFactor = productuom.ConversionFactor,
                    QtyReceipt = d.QtyReceipt,
                    QtyReceiptBase = (int)(d.QtyReceipt * productuom.ConversionFactor),
                    QtyRejected = d.QtyRejected,
                    QtyRejectedBase = (int)(d.QtyRejected * productuom.ConversionFactor),
                    PricePerUoM = d.PricePerUoM
                });
            }

            if (details.Count <= 0)
                throw new InvalidOperationException("No product provided or product qty is 0");

            // Note: We don't calculate total amount here either
            // The SP will calculate it from the details JSON
            var entity = new PurchaseReceipt
            {
                // TransactionNo will be set by SP
                PurchaseOrderID = dto.PurchaseOrderID,
                PurchaseOrderNo = po.PurchaseOrderNo,
                LocationID = dto.LocationID,
                LocationCode = location.LocationCode,
                LocationName = location.LocationName,
                DeliveryOrderNo = dto.DeliveryOrderNo,
                SupplierID = dto.SupplierID,
                SupplierCode = supplier.SupplierCode,
                SupplierName = supplier.SupplierName,
                ReceiptDate = dto.ReceiptDate,
                TotalAmount = 0, // Will be calculated by SP
                Status = dto.Status,
                CreatedAt = now,
                CreatedBy = currentUserName,
                UpdatedAt = now,
                UpdatedBy = currentUserName,
                PurchaseReceiptDetails = details
            };

            // SP will:
            // 1. Generate Transaction Number (with lock)
            // 2. Calculate Total Amount
            // 3. Insert Master
            // 4. Insert Details
            // All in ONE atomic transaction!
            await _repo.AddAsync(entity);

            return MapToDto(entity);
        }

        public async Task VoidAsync(int id, VoidRequest dto)
        {
            var existing = await _repo.GetByIdAsync(id);
            if (existing == null)
                throw new KeyNotFoundException($"Purchase Receipt {id} not found");

            if(existing.Status == AppEnum.StatusDocument.Void.ToString())
                throw new InvalidOperationException($"Purchase Receipt {id} is already voided");

            if (existing.Status == AppEnum.StatusDocument.Close.ToString())
                throw new InvalidOperationException($"Purchase Receipt {id} is closed and cannot be voided");

            if (existing.PurchaseReceiptDetails.Any(d => d.QtyReturnedBase > 0))
                throw new InvalidOperationException($"Purchase Receipt {id} has returned items and cannot be voided, please void Purchase Return first");

            await _repo.VoidAsync(id, dto);
        }

        private static PurchaseReceiptDto MapToDto(PurchaseReceipt data)
        {
            return new PurchaseReceiptDto
            {
                PurchaseReceiptID = data.PurchaseReceiptID,
                PurchaseReceiptNo = data.PurchaseReceiptNo,
                PurchaseOrderID = data.PurchaseOrderID,
                PurchaseOrderNo = data.PurchaseOrderNo,
                LocationID = data.LocationID,
                LocationCode = data.LocationCode,
                LocationName = data.LocationName,
                DeliveryOrderNo = data.DeliveryOrderNo,
                SupplierID = data.SupplierID,
                SupplierCode = data.SupplierCode ?? string.Empty,
                SupplierName = data.SupplierName ?? string.Empty,
                ReceiptDate = data.ReceiptDate,
                TotalAmount = data.TotalAmount,
                Status = data.Status,
                Details = data.PurchaseReceiptDetails?.Select(d => new PurchaseReceiptDetailDto
                {
                    PurchaseReceiptDetailID = d.PurchaseReceiptDetailID,
                    PurchaseReceiptID = d.PurchaseReceiptID,
                    ProductID = d.ProductID,
                    ProductCode = d.ProductCode ?? string.Empty,
                    ProductName = d.ProductName ?? string.Empty,
                    UomReceiptID = d.UoMReceiptID,
                    UomReceiptCode = d.UoMReceiptCode,
                    UomReceiptName = d.UoMReceiptName,
                    QtyReceipt = d.QtyReceipt,
                    QtyRejected = d.QtyRejected,
                    PricePerUom = d.PricePerUoM,
                    SubTotal = d.QtyReceipt * d.PricePerUoM,
                    QtyReturned = d.QtyReturned
                }).ToList() ?? new List<PurchaseReceiptDetailDto>()
            };
        }

        // Purchase Return
        public async Task<IEnumerable<PurchaseReceiptDto>> GetAvailableGRNsAsync()
        {
            var entity = await _repo.GetAvailableGRNsAsync();
            return entity.Select(MapToDto);
        }
    }
}

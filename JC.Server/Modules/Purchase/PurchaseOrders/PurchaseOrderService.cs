using JC.Server.Data;
using JC.Server.Models;
using JC.Server.Modules.Master.Products;
using JC.Server.Modules.Master.PurchaseOrderTypes;
using JC.Server.Modules.Master.Suppliers;
using JC.Server.Services;
using JC.Server.Shared.Classes;
using JC.Server.Shared.DTOs;
using Microsoft.EntityFrameworkCore;
using static JC.Server.Shared.DTOs.Pagination;

namespace JC.Server.Modules.Purchase.PurchaseOrders
{
    public class PurchaseOrderService : IPurchaseOrderService
    {
        private readonly IPurchaseOrderRepository _repo;
        private readonly IProductRepository _productRepo;
        private readonly ISupplierRepository _supplierRepo;
        private readonly IPurchaseOrderTypeRepository _potypeRepo;
        private readonly ICurrentUserService _currentUser;
        private readonly IExcelService _excelService;
        private readonly AppDbContext _context;

        public PurchaseOrderService(
            IPurchaseOrderRepository repo, 
            IProductRepository productRepo, 
            ISupplierRepository supplierRepo,
            IPurchaseOrderTypeRepository poTypeRepo,
            ICurrentUserService currentUser,
            IExcelService excelService,
            AppDbContext context)
        {
            _repo = repo;
            _productRepo = productRepo;
            _potypeRepo = poTypeRepo;
            _supplierRepo = supplierRepo;
            _currentUser = currentUser;
            _excelService = excelService;
            _context = context;
        }

        public async Task<IEnumerable<PurchaseOrderDto>> GetAllAsync()
        {
            var purchaseOrders = await _repo.GetAllAsync();
            return purchaseOrders.Select(MapToDto);
        }

        public async Task<PaginationResult<PurchaseOrderDto>> GetByPageAsync(PurchaseOrderFilterRequest request)
        {
            var purchaseOrders = await _repo.GetByPageAsync(
                request.Page, request.PageSize, request.SearchTerm, 
                request.POTypeID, request.SupplierID, request.Status, 
                request.OrderDateFrom, request.OrderDateTo);
            return new PaginationResult<PurchaseOrderDto>
            {
                Items = purchaseOrders.Items.Select(MapToDto).ToList(),
                TotalCount = purchaseOrders.TotalCount,
                Page = purchaseOrders.Page,
                PageSize = purchaseOrders.PageSize
            };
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

            var supplier = await _supplierRepo.GetByIdAsync(dto.SupplierID);
            if (supplier == null)
                throw new KeyNotFoundException($"Supplier {dto.SupplierID} not found");

            var PurchaseOrderType = await _potypeRepo.GetByIdAsync(dto.PurchaseOrderTypeID);
            if (PurchaseOrderType == null)
                throw new KeyNotFoundException($"PurchaseOrderType {dto.PurchaseOrderTypeID} not found");

            var details = new List<PurchaseOrderDetail>();

            foreach (var d in dto.Details)
            {
                // Await conversion factor dari repository
                var product = await _productRepo.GetByIdAsync(d.ProductID);

                if (product == null)
                    throw new KeyNotFoundException($"Product {d.ProductID} not found");

                var productuom = product.ProductUoMs.FirstOrDefault(p => p.ProductID == d.ProductID && p.UomID == d.UomID);
                if(productuom == null)
                    throw new KeyNotFoundException($"Product {d.ProductID} with UomID: {d.UomID} not found");

                if (d.QtyOrdered <= 0)
                    continue;

                details.Add(new PurchaseOrderDetail
                {
                    ProductID = d.ProductID,
                    ProductCode = product.ProductName,
                    ProductName = product.ProductName,
                    UoMOrderID = d.UomID,
                    UoMOrderCode = productuom.Uom.UomCode,
                    UoMOrderName = productuom.Uom.UomName,
                    ConversionFactor = productuom.ConversionFactor,
                    QtyOrder = d.QtyOrdered,
                    QtyOrderBase = (int)(d.QtyOrdered * productuom.ConversionFactor),
                    PricePerUoM = d.PricePerUom
                });
            }

            if (details.Count <= 0)
                throw new InvalidOperationException("No product provided or product qty is 0");

            // Note: We don't calculate total amount here either
            // The SP will calculate it from the details JSON
            var purchaseOrder = new PurchaseOrder
            {
                // TransactionNo will be set by SP
                SupplierID = dto.SupplierID,
                SupplierCode = supplier.SupplierCode,
                SupplierName = supplier.SupplierName,
                PurchaseOrderTypeID = dto.PurchaseOrderTypeID,
                PurchaseOrderTypeCode = PurchaseOrderType.PurchaseOrderTypeCode,
                PurchaseOrderTypeName = PurchaseOrderType.PurchaseOrderTypeName,
                OrderDate = dto.OrderDate,
                TotalAmount = 0, // Will be calculated by SP
                Status = dto.Status,
                CreatedAt = now,
                CreatedBy = currentUserName,
                UpdatedAt = now,
                UpdatedBy = currentUserName,
                PurchaseOrderDetails = details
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
            if (purchaseOrder == null) 
                throw new KeyNotFoundException("Purchase Order not found");

            var currentUserName = _currentUser.GetCurrentUserName();

            var supplier = await _supplierRepo.GetByIdAsync(dto.SupplierID);
            if (supplier == null)
                throw new KeyNotFoundException($"Supplier {dto.SupplierID} not found");

            var PurchaseOrderType = await _potypeRepo.GetByIdAsync(dto.PurchaseOrderTypeID);
            if (PurchaseOrderType == null)
                throw new KeyNotFoundException($"PurchaseOrderType {dto.PurchaseOrderTypeID} not found");

            var details = new List<PurchaseOrderDetail>();

            foreach (var d in dto.Details)
            {
                var product = await _productRepo.GetByIdAsync(d.ProductID);

                if (product == null)
                    throw new KeyNotFoundException($"Product {d.ProductID} not found");

                var productuom = product.ProductUoMs.FirstOrDefault(p => p.ProductID == id && p.UomID == d.UomID);
                if (productuom == null)
                    throw new KeyNotFoundException($"Product {d.ProductID} with UomID: {d.UomID} not found");
            }

            // No need to calculate total amount here
            // The SP will calculate it from the details JSON
            purchaseOrder.SupplierID = dto.SupplierID;
            purchaseOrder.SupplierCode = supplier.SupplierCode;
            purchaseOrder.SupplierName = supplier.SupplierName;
            purchaseOrder.PurchaseOrderTypeID = dto.PurchaseOrderTypeID;
            purchaseOrder.PurchaseOrderTypeCode = PurchaseOrderType.PurchaseOrderTypeCode;
            purchaseOrder.PurchaseOrderTypeName = PurchaseOrderType.PurchaseOrderTypeName;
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
                //ProductCode = ,
                QtyOrderBase = d.QtyOrderedBase,
                PricePerUoM = d.PricePerUom
            }).ToList();

            // SP will:
            // 1. Calculate Total Amount
            // 2. Update Master
            // 3. Delete old details
            // 4. Insert new details
            // All in ONE atomic transaction!
            await _repo.UpdateAsync(purchaseOrder);
        }

        public async Task VoidAsync(int id, VoidRequest dto)
        {
            var existing = await _repo.GetByIdAsync(id);
            if (existing == null)
                throw new KeyNotFoundException($"Purchase Order {id} not found");

            if(existing.Status == AppEnum.StatusDocument.Void.ToString())
                throw new InvalidOperationException($"Purchase Order {id} is already voided");

            if(existing.Status == AppEnum.StatusDocument.Close.ToString())
                throw new InvalidOperationException($"Purchase Order {id} is closed and cannot be void");

            if(existing.Status != AppEnum.StatusDocument.Approve.ToString())
                throw new InvalidOperationException($"Purchase Order {id} has been processed and cannot be void");

            await _repo.VoidAsync(id, dto);
        }

        private static PurchaseOrderDto MapToDto(PurchaseOrder po)
        {
            return new PurchaseOrderDto
            {
                PurchaseOrderID = po.PurchaseOrderID,
                PurchaseOrderNo = po.PurchaseOrderNo,
                SupplierID = po.SupplierID,
                SupplierName = po.SupplierName,
                PurchaseOrderTypeID = po.PurchaseOrderTypeID,
                PurchaseOrderTypeName = po.PurchaseOrderTypeName,
                OrderDate = po.OrderDate,
                TotalAmount = po.TotalAmount,
                Status = po.Status,
                Details = po.PurchaseOrderDetails?.Select(d => new PurchaseOrderDetailDto
                {
                    PurchaseOrderDetailID = d.PurchaseOrderDetailID,
                    PurchaseOrderID = d.PurchaseOrderID,
                    ProductID = d.ProductID,
                    ProductName = d.ProductName,
                    UomOrderID = d.UoMOrderID,
                    UomOrderName = d.UoMOrderName,
                    QtyOrdered = d.QtyOrder,
                    QtyReceipt = d.QtyReceipt,
                    PricePerUom = d.PricePerUoM,
                    SubTotal = d.QtyOrder * d.PricePerUoM
                }).ToList() ?? new List<PurchaseOrderDetailDto>()
            };
        }


        // Purchase Receipt
        public async Task<IEnumerable<PurchaseOrderDto>> GetAvailablePOsAsync()
        {
            var entity = await _repo.GetAvailablePOsAsync();
            return entity.Select(MapToDto);
        }

        public async Task<byte[]> GenerateProductTemplateAsync()
        {
            // Get all active products with their UOMs from database
            var productTemplates = await _context.ProductUoMs
                .Include(pu => pu.Product)
                .Include(pu => pu.Uom)
                .Where(pu => pu.Product.isActive && pu.Uom.isActive)
                .OrderBy(pu => pu.Product.ProductCode)
                .ThenBy(pu => pu.Uom.UomCode)
                .Select(pu => new ExcelTemplateDto
                {
                    ProductID = pu.ProductID,
                    ProductCode = pu.Product.ProductCode,
                    ProductName = pu.Product.ProductName,
                    UomID = pu.ProductUomID,
                    UomCode = pu.Uom.UomCode,
                    UomName = pu.Uom.UomName,
                    PurchasePrice = pu.purchase_price,
                    SellingPrice = pu.selling_price
                })
                .ToListAsync();

            // Define Excel headers
            var headers = new[] { "Product Code", "Product Name", "UoMName", "Qty", "Purchase Price", "Selling Price" };

            // Generate Excel file
            var excelBytes = _excelService.GenerateProductTemplate(
                productTemplates,
                headers,
                item => new object[] 
                { 
                    item.ProductCode, 
                    item.ProductName, 
                    item.UomName,
                    0, // Default Qty Order
                    item.PurchasePrice,
                    item.SellingPrice
                });

            return await excelBytes;
        }
    }
}

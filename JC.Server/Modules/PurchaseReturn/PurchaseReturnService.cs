using JC.Server.Models;
using JC.Server.Modules.ReturnTypes;
using JC.Server.Modules.Locations;
using JC.Server.Modules.Products;
using JC.Server.Modules.PurchaseReceipts;
using JC.Server.Modules.Reasons;
using JC.Server.Modules.Suppliers;
using JC.Server.Services;
using Microsoft.EntityFrameworkCore.Metadata.Conventions;
using MongoDB.Driver;
using static JC.Server.Data.GenericClass;

namespace JC.Server.Modules.PurchaseReturns
{
    public class PurchaseReturnService : IPurchaseReturnService
    {
        private readonly IPurchaseReturnRepository _repo;
        private readonly IPurchaseReceiptRepository _purchaseReceiptRepo;
        private readonly IProductRepository _productRepo;
        private readonly ISupplierRepository _supplierRepo;
        private readonly IReasonRepository _reasonRepo;
        private readonly ILocationRepository _locationRepo;
        private readonly IReturnTypeRepository _returnTypeRepo;
        private readonly ICurrentUserService _currentUser;

        public PurchaseReturnService(
            IPurchaseReturnRepository repo,
            IPurchaseReceiptRepository purchaseReceiptRepo,
            IProductRepository productRepo,
            ISupplierRepository supplierRepo,
            IReasonRepository reasonRepo,
            ILocationRepository locationRepo,
            IReturnTypeRepository returnTypeRepo,
            ICurrentUserService currentUser)
        {
            _repo = repo;
            _purchaseReceiptRepo = purchaseReceiptRepo;
            _productRepo = productRepo;
            _supplierRepo = supplierRepo;
            _reasonRepo = reasonRepo;
            _locationRepo = locationRepo;
            _returnTypeRepo = returnTypeRepo;
            _currentUser = currentUser;
        }

        public async Task<IEnumerable<PurchaseReturnDto>> GetAllAsync()
        {
            var entity = await _repo.GetAllAsync();
            return entity.Select(MapToDto);
        }

        public async Task<PaginationResult<PurchaseReturnDto>> GetByPageAsync(PurchaseReturnFilterRequest request)
        {
            var entity = await _repo.GetByPageAsync(
                request.Page, request.PageSize, request.SearchTerm,
                request.SupplierID, request.Status,
                request.ReturnDateFrom, request.ReturnDateTo);
            return new PaginationResult<PurchaseReturnDto>
            {
                Items = entity.Items.Select(MapToDto).ToList(),
                TotalCount = entity.TotalCount,
                Page = entity.Page,
                PageSize = entity.PageSize
            };
        }

        public async Task<PurchaseReturnDto?> GetByIdAsync(int id)
        {
            var entity = await _repo.GetByIdAsync(id);
            if (entity == null) return null;
            return MapToDto(entity);
        }

        public async Task<PurchaseReturnDto> CreateAsync(CreatePurchaseReturnDto dto)
        {
            // No need to generate Transaction Number here anymore!
            // The stored procedure will handle it in ONE atomic transaction
            // This prevents race condition even with 5 concurrent clients

            var now = DateTime.UtcNow;
            var currentUserName = _currentUser.GetCurrentUserName();

            var pr = await _purchaseReceiptRepo.GetByIdAsync(dto.PurchaseReceiptID);
            if (pr == null)
                throw new KeyNotFoundException($"Purchase Receipt {dto.PurchaseReceiptID} not found");

            var location = await _locationRepo.GetByIdAsync(dto.LocationID);
            if (location == null)
                throw new KeyNotFoundException($"Location {dto.LocationID} not found");

            var supplier = await _supplierRepo.GetByIdAsync(dto.SupplierID);
            if (supplier == null)
                throw new KeyNotFoundException($"Supplier {dto.SupplierID} not found");

            var details = new List<PurchaseReturnDetail>();

            foreach (var d in dto.Details)
            {
                // Await conversion factor dari repository
                var product = await _productRepo.GetByIdAsync(d.ProductID);

                if (product == null)
                    throw new KeyNotFoundException($"Product {d.ProductID} not found");

                var productuom = product.ProductUoMs.FirstOrDefault(p => p.ProductID == d.ProductID && p.UomID == d.UomReturnID);
                if (productuom == null)
                    throw new KeyNotFoundException($"Product {d.ProductID} with UomID: {d.UomReturnID} not found");

                var reason = await _reasonRepo.GetByIdAsync(d.ReasonID);
                if (reason == null)
                    throw new KeyNotFoundException($"Reason {d.ReasonID} not found");

                var returnType = await _returnTypeRepo.GetByIdAsync(d.ReturnTypeID);
                if (returnType == null)
                    throw new KeyNotFoundException($"Return Type {d.ReturnTypeID} not found");


                details.Add(new PurchaseReturnDetail
                {
                    ProductID = d.ProductID,
                    ProductCode = product.ProductCode,
                    ProductName = product.ProductName,
                    UoMReturnID = d.UomReturnID,
                    UoMReturnCode = product.BaseUom.UomCode,
                    UoMReturnName = product.BaseUom.UomName,
                    ConversionFactor = productuom.ConversionFactor,
                    QtyReturn = d.QtyReturn,
                    QtyReturnBase = (int)(d.QtyReturn * productuom.ConversionFactor),
                    PricePerUoM = d.PricePerUoM,
                    ReasonID = d.ReasonID,
                    ReasonCode = reason.ReasonCode,
                    ReasonName = reason.ReasonName,
                    ReturnTypeID = d.ReturnTypeID,
                    ReturnTypeCode = returnType.ReturnTypeCode,
                    ReturnTypeName = returnType.ReturnTypeName
                });
            }

            // Note: We don't calculate total amount here either
            // The SP will calculate it from the details JSON
            var entity = new PurchaseReturn
            {
                // TransactionNo will be set by SP
                PurchaseReceiptID = dto.PurchaseReceiptID,
                PurchaseReceiptNo = pr.PurchaseReceiptNo,
                LocationID = dto.LocationID,
                LocationCode = location.LocationCode,
                LocationName = location.LocationName,
                SupplierID = dto.SupplierID,
                SupplierCode = supplier.SupplierCode,
                SupplierName = supplier.SupplierName,
                ReturnDate = dto.ReturnDate,
                TotalAmount = 0, // Will be calculated by SP
                Status = dto.Status,
                CreatedAt = now,
                CreatedBy = currentUserName,
                UpdatedAt = now,
                UpdatedBy = currentUserName,
                PurchaseReturnDetails = details,
                TaxAmount = dto.TaxAmount,
                TaxAmountInPercent = dto.TaxAmountInPercent,
                ShippingCost = dto.ShippingCost,
                OtherCost = dto.OtherCost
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

        public async Task UpdateAsync(int id, UpdatePurchaseReturnDto dto)
        {
            var entity = await _repo.GetByIdAsync(id);
            if (entity == null)
                throw new KeyNotFoundException("Purchase Return not found");
            var currentUserName = _currentUser.GetCurrentUserName();

            var supplier = await _supplierRepo.GetByIdAsync(dto.SupplierID);
            if (supplier == null)
                throw new KeyNotFoundException($"Supplier {dto.SupplierID} not found");

            var details = new List<PurchaseReturnDetail>();

            foreach (var d in dto.Details)
            {
                var product = await _productRepo.GetByIdAsync(d.ProductID);

                if (product == null)
                    throw new KeyNotFoundException($"Product {d.ProductID} not found");

                var productuom = product.ProductUoMs.FirstOrDefault(p => p.ProductID == id && p.UomID == d.UomReturnID);
                if (productuom == null)
                    throw new KeyNotFoundException($"Product {d.ProductID} with UomID: {d.UomReturnID} not found");

                var reason = await _reasonRepo.GetByIdAsync(d.ReasonID);
                if (reason == null)
                    throw new KeyNotFoundException($"Reason {d.ReasonID} not found");
            }

            // No need to calculate total amount here
            // The SP will calculate it from the details JSON
            entity.SupplierID = dto.SupplierID;
            entity.SupplierCode = supplier.SupplierCode;
            entity.SupplierName = supplier.SupplierName;
            entity.ReturnDate = dto.ReturnDate;
            entity.Status = dto.Status;
            entity.UpdatedAt = DateTime.UtcNow;
            entity.UpdatedBy = currentUserName;
            entity.TaxAmount = dto.TaxAmount;
            entity.TaxAmountInPercent = dto.TaxAmountInPercent;
            entity.ShippingCost = dto.ShippingCost;
            entity.OtherCost = dto.OtherCost;
            // Update details
            entity.PurchaseReturnDetails = dto.Details.Select(d => new PurchaseReturnDetail
            {
                PurchaseReturnDetailID = d.PurchaseReturnDetailID ?? 0,
                PurchaseReturnID = id,
                ProductID = d.ProductID,
                ReasonID = d.ReasonID,
                ReturnTypeID = d.ReturnTypeID,
                //ProductCode = ,
                QtyReturnBase = d.QtyReturn,
                PricePerUoM = d.PricePerUoM
            }).ToList();

            // SP will:
            // 1. Calculate Total Amount
            // 2. Update Master
            // 3. Delete old details
            // 4. Insert new details
            // All in ONE atomic transaction!
            await _repo.UpdateAsync(entity);
        }

        public async Task DeleteAsync(int id)
        {
            var entity = await _repo.GetByIdAsync(id);
            if (entity == null) throw new KeyNotFoundException("Purchase Return not found");

            await _repo.DeleteAsync(entity);
        }

        private static PurchaseReturnDto MapToDto(PurchaseReturn data)
        {
            return new PurchaseReturnDto
            {
                PurchaseReturnID = data.PurchaseReturnID,
                PurchaseReturnNo = data.PurchaseReturnNo,
                PurchaseReceiptID = data.PurchaseReceiptID,
                PurchaseReceiptNo = data.PurchaseReceiptNo,
                LocationID = data.LocationID,
                LocationCode = data.LocationCode,
                LocationName = data.LocationName,
                SupplierID = data.SupplierID,
                SupplierCode = data.SupplierCode ?? string.Empty,
                SupplierName = data.SupplierName ?? string.Empty,
                ReturnDate = data.ReturnDate,
                Description = data.Description,
                TotalAmount = data.TotalAmount,
                Status = data.Status,
                Details = data.PurchaseReturnDetails?.Select(d => new PurchaseReturnDetailDto
                {
                    PurchaseReturnDetailID = d.PurchaseReturnDetailID,
                    PurchaseReturnID = d.PurchaseReturnID,
                    ProductID = d.ProductID,
                    ProductCode = d.ProductCode ?? string.Empty,
                    ProductName = d.ProductName ?? string.Empty,
                    UomReturnID = d.UoMReturnID,
                    UomReturnCode = d.UoMReturnCode,
                    UomReturnName = d.UoMReturnName,
                    QtyReturn = d.QtyReturn,
                    PricePerUoM = d.PricePerUoM,
                    SubTotal = d.QtyReturn * d.PricePerUoM,
                    ReasonID = d.ReasonID,
                    ReasonCode = d.ReasonCode,
                    ReasonName = d.ReasonName
                }).ToList() ?? new List<PurchaseReturnDetailDto>(),
                TaxAmount = data.TaxAmount,
                TaxAmountInPercent = data.TaxAmountInPercent,
                ShippingCost = data.ShippingCost
            };
        }
    }
}

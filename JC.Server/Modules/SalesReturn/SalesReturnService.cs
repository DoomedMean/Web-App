using JC.Server.Models;
using JC.Server.Modules.Locations;
using JC.Server.Modules.Products;
using JC.Server.Modules.SalesDeliveries;
using JC.Server.Modules.Reasons;
using JC.Server.Modules.Customers;
using JC.Server.Modules.ReturnTypes;
using JC.Server.Services;
using Microsoft.EntityFrameworkCore.Metadata.Conventions;
using MongoDB.Driver;
using static JC.Server.Data.GenericClass;

namespace JC.Server.Modules.SalesReturns
{
    public class SalesReturnService : ISalesReturnService
    {
        private readonly ISalesReturnRepository _repo;
        private readonly ISalesDeliveryRepository _salesDeliveryRepo;
        private readonly IProductRepository _productRepo;
        private readonly ICustomerRepository _customerRepo;
        private readonly IReasonRepository _reasonRepo;
        private readonly ILocationRepository _locationRepo;
        private readonly IReturnTypeRepository _returnTypeRepo;
        private readonly ICurrentUserService _currentUser;

        public SalesReturnService(
            ISalesReturnRepository repo,
            ISalesDeliveryRepository salesDeliveryRepo,
            IProductRepository productRepo,
            ICustomerRepository customerRepo,
            IReasonRepository reasonRepo,
            ILocationRepository locationRepo,
            IReturnTypeRepository returnTypeRepo,
            ICurrentUserService currentUser)
        {
            _repo = repo;
            _salesDeliveryRepo = salesDeliveryRepo;
            _productRepo = productRepo;
            _customerRepo = customerRepo;
            _reasonRepo = reasonRepo;
            _locationRepo = locationRepo;
            _returnTypeRepo = returnTypeRepo;
            _currentUser = currentUser;
        }

        public async Task<IEnumerable<SalesReturnDto>> GetAllAsync()
        {
            var entity = await _repo.GetAllAsync();
            return entity.Select(MapToDto);
        }

        public async Task<PaginationResult<SalesReturnDto>> GetByPageAsync(SalesReturnFilterRequest request)
        {
            var entity = await _repo.GetByPageAsync(
                request.Page, request.PageSize, request.SearchTerm,
                request.CustomerID, request.Status,
                request.ReturnDateFrom, request.ReturnDateTo);
            return new PaginationResult<SalesReturnDto>
            {
                Items = entity.Items.Select(MapToDto).ToList(),
                TotalCount = entity.TotalCount,
                Page = entity.Page,
                PageSize = entity.PageSize
            };
        }

        public async Task<SalesReturnDto?> GetByIdAsync(int id)
        {
            var entity = await _repo.GetByIdAsync(id);
            if (entity == null) return null;
            return MapToDto(entity);
        }

        public async Task<SalesReturnDto> CreateAsync(CreateSalesReturnDto dto)
        {
            // No need to generate Transaction Number here anymore!
            // The stored procedure will handle it in ONE atomic transaction
            // This prevents race condition even with 5 concurrent clients

            var now = DateTime.UtcNow;
            var currentUserName = _currentUser.GetCurrentUserName();

            SalesDelivery? sd = null;

            if (dto.SalesDeliveryID.HasValue)
            {
                sd = await _salesDeliveryRepo.GetByIdAsync(dto.SalesDeliveryID.Value);
                if (sd == null)
                    throw new KeyNotFoundException($"Sales Delivery {dto.SalesDeliveryID} not found");
            }

            var location = await _locationRepo.GetByIdAsync(dto.LocationID);
            if (location == null)
                throw new KeyNotFoundException($"Location {dto.LocationID} not found");

            var customer = await _customerRepo.GetByIdAsync(dto.CustomerID);
            if (customer == null)
                throw new KeyNotFoundException($"Customer {dto.CustomerID} not found");

            var details = new List<SalesReturnDetail>();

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

                details.Add(new SalesReturnDetail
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
            var entity = new SalesReturn
            {
                // TransactionNo will be set by SP
                SalesDeliveryID = dto.SalesDeliveryID,
                SalesDeliveryNo = sd?.SalesDeliveryNo,
                LocationID = dto.LocationID,
                LocationCode = location.LocationCode,
                LocationName = location.LocationName,
                CustomerID = dto.CustomerID,
                CustomerCode = customer.CustomerCode,
                CustomerName = customer.CustomerName,
                ReturnDate = dto.ReturnDate,
                TotalAmount = 0, // Will be calculated by SP
                Status = dto.Status,
                CreatedAt = now,
                CreatedBy = currentUserName,
                UpdatedAt = now,
                UpdatedBy = currentUserName,
                SalesReturnDetails = details,
                TaxAmount = dto.TaxAmount,
                TaxAmountInPercent = dto.TaxAmountInPercent,
                ShippingCost = dto.ShippingCost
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

        public async Task UpdateAsync(int id, UpdateSalesReturnDto dto)
        {
            var entity = await _repo.GetByIdAsync(id);
            if (entity == null)
                throw new KeyNotFoundException("Sales Return not found");
            var currentUserName = _currentUser.GetCurrentUserName();

            var customer = await _customerRepo.GetByIdAsync(dto.CustomerID);
            if (customer == null)
                throw new KeyNotFoundException($"Customer {dto.CustomerID} not found");

            var details = new List<SalesReturnDetail>();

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
            entity.CustomerID = dto.CustomerID;
            entity.CustomerCode = customer.CustomerCode;
            entity.CustomerName = customer.CustomerName;
            entity.ReturnDate = dto.ReturnDate;
            entity.Status = dto.Status;
            entity.UpdatedAt = DateTime.UtcNow;
            entity.UpdatedBy = currentUserName;
            entity.TaxAmount = dto.TaxAmount;
            entity.TaxAmountInPercent = dto.TaxAmountInPercent;
            entity.ShippingCost = dto.ShippingCost;
            entity.OtherCost = dto.OtherCost;
            // Update details
            entity.SalesReturnDetails = dto.Details.Select(d => new SalesReturnDetail
            {
                SalesReturnDetailID = d.SalesReturnDetailID ?? 0,
                //SalesReturnID = id,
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
            if (entity == null) throw new KeyNotFoundException("Sales Return not found");

            await _repo.DeleteAsync(entity);
        }

        private static SalesReturnDto MapToDto(SalesReturn data)
        {
            return new SalesReturnDto
            {
                SalesReturnID = data.SalesReturnID,
                SalesReturnNo = data.SalesReturnNo,
                SalesDeliveryID = data.SalesDeliveryID ?? null,
                SalesDeliveryNo = data.SalesDeliveryNo,
                LocationID = data.LocationID,
                LocationCode = data.LocationCode,
                LocationName = data.LocationName,
                CustomerID = data.CustomerID,
                CustomerCode = data.CustomerCode ?? string.Empty,
                CustomerName = data.CustomerName ?? string.Empty,
                ReturnDate = data.ReturnDate,
                Description = data.Description,
                TotalAmount = data.TotalAmount,
                Status = data.Status,
                Details = data.SalesReturnDetails?.Select(d => new SalesReturnDetailDto
                {
                    SalesReturnDetailID = d.SalesReturnDetailID,
                    SalesReturnID = d.SalesReturnID,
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
                    ReasonName = d.ReasonName,
                    ReturnTypeID = d.ReturnTypeID,
                    ReturnTypeCode = d.ReturnTypeCode,
                    ReturnTypeName = d.ReturnTypeName
                }).ToList() ?? new List<SalesReturnDetailDto>(),
                TaxAmount = data.TaxAmount,
                TaxAmountInPercent = data.TaxAmountInPercent,
                ShippingCost = data.ShippingCost,
                OtherCost = data.OtherCost,
            };
        }
    }
}

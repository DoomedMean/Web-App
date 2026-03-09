using JC.Server.Models;
using JC.Server.Modules.Master.Customers;
using JC.Server.Modules.Master.Locations;
using JC.Server.Modules.Master.Products;
using JC.Server.Modules.Sales.SalesOrders;
using JC.Server.Modules.Stock.StockInformation;
using JC.Server.Services;
using JC.Server.Shared.Classes;
using JC.Server.Shared.DTOs;
using static JC.Server.Shared.DTOs.Pagination;

namespace JC.Server.Modules.Sales.SalesDelivered
{
    public class SalesDeliveryService : ISalesDeliveryService
    {
        private readonly ISalesDeliveryRepository _repo;
        private readonly ISalesOrderRepository _salesOrderRepo;
        private readonly IStockInformationRepository _stockInformationRepo;
        private readonly IProductRepository _productRepo;
        private readonly ICustomerRepository _customerRepo;
        private readonly ILocationRepository _locationRepo;
        private readonly ICurrentUserService _currentUser;

        public SalesDeliveryService(
            ISalesDeliveryRepository repo,
            ISalesOrderRepository salesOrderRepo,
            IStockInformationRepository stockInformationRepository,
            IProductRepository productRepo,
            ICustomerRepository customerRepo,
            ILocationRepository locationRepo,
            ICurrentUserService currentUser)
        {
            _repo = repo;
            _salesOrderRepo = salesOrderRepo;
            _stockInformationRepo = stockInformationRepository;
            _productRepo = productRepo;
            _customerRepo = customerRepo;
            _locationRepo = locationRepo;
            _currentUser = currentUser;
        }

        public async Task<IEnumerable<SalesDeliveryDto>> GetAllAsync()
        {
            var entity = await _repo.GetAllAsync();
            return entity.Select(MapToDto);
        }

        public async Task<PaginationResult<SalesDeliveryDto>> GetByPageAsync(SalesDeliveryFilterRequest request)
        {
            var entity = await _repo.GetByPageAsync(
                request.Page, request.PageSize, request.SearchTerm,
                request.LocationID, request.CustomerID, request.Status,
                request.DeliveryDateFrom, request.DeliveryDateTo);
            return new PaginationResult<SalesDeliveryDto>
            {
                Items = entity.Items.Select(MapToDto).ToList(),
                TotalCount = entity.TotalCount,
                Page = entity.Page,
                PageSize = entity.PageSize
            };
        }

        public async Task<SalesDeliveryDto?> GetByIdAsync(int id)
        {
            var entity = await _repo.GetByIdAsync(id);
            if (entity == null) return null;
            return MapToDto(entity);
        }

        public async Task<SalesDeliveryDto> CreateAsync(CreateSalesDeliveryDto dto)
        {
            // No need to generate Transaction Number here anymore!
            // The stored procedure will handle it in ONE atomic transaction
            // This prevents race condition even with 5 concurrent clients

            var now = DateTime.UtcNow;
            var currentUserName = _currentUser.GetCurrentUserName();

            SalesOrder? so = null;

            if(dto.SalesOrderID != null && dto.SalesOrderID > 0)
            {
                so = await _salesOrderRepo.GetByIdAsync((int)dto.SalesOrderID);
                if (so == null)
                    throw new KeyNotFoundException($"Sales Order {dto.SalesOrderID} not found");
            }

            var location = await _locationRepo.GetByIdAsync(dto.LocationID);
            if (location == null)
                throw new KeyNotFoundException($"Location {dto.LocationID} not found");

            var customer = await _customerRepo.GetByIdAsync(dto.CustomerID);
            if (customer == null)
                throw new KeyNotFoundException($"Customer {dto.CustomerID} not found");

            var details = new List<SalesDeliveryDetail>();

            foreach (var d in dto.Details)
            {
                // Await conversion factor dari repository
                var product = await _productRepo.GetByIdAsync(d.ProductID);

                if (product == null)
                    throw new KeyNotFoundException($"Product {d.ProductID} not found");

                var productuom = product.ProductUoMs.FirstOrDefault(p => p.ProductID == d.ProductID && p.UomID == d.UomID);
                if (productuom == null)
                    throw new KeyNotFoundException($"Product {d.ProductID} with UomID: {d.UomID} not found");

                if (d.Qty <= 0)
                    continue;

                var stock = await _stockInformationRepo.GetAvailableStockAsync(dto.LocationID, d.ProductID);

                if ((d.Qty * productuom.ConversionFactor) > stock?.Stock)
                    throw new InvalidOperationException($"Insufficient stock for {product.ProductName}");

                details.Add(new SalesDeliveryDetail
                {
                    ProductID = d.ProductID,
                    ProductCode = product.ProductCode,
                    ProductName = product.ProductName,
                    UoMDeliveryID = d.UomID,
                    UoMDeliveryCode = productuom.Uom.UomCode,
                    UoMDeliveryName = productuom.Uom.UomName,
                    ConversionFactor = productuom.ConversionFactor,
                    QtyDelivered = -Math.Abs(d.Qty),
                    QtyDeliveredBase = (int) -Math.Abs(d.Qty * productuom.ConversionFactor),
                    PricePerUoM = d.PricePerUoM
                });
            }

            // Note: We don't calculate total amount here either
            // The SP will calculate it from the details JSON
            var entity = new SalesDelivery
            {
                // TransactionNo will be set by SP
                SalesOrderID = so?.SalesOrderID ?? null,
                SalesOrderNo = so?.SalesOrderNo ?? null,
                LocationID = dto.LocationID,
                LocationCode = location.LocationCode,
                LocationName = location.LocationName,
                CustomerID = dto.CustomerID,
                CustomerCode = customer.CustomerCode,
                CustomerName = customer.CustomerName,
                DeliveryDate = dto.DeliveryDate,
                TotalAmount = 0, // Will be calculated by SP
                Status = dto.Status,
                CreatedAt = now,
                CreatedBy = currentUserName,
                UpdatedAt = now,
                UpdatedBy = currentUserName,
                SalesDeliveryDetails = details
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
                throw new KeyNotFoundException($"Sales Delivery {id} not found");

            if (existing.Status == AppEnum.StatusDocument.Void.ToString())
                throw new InvalidOperationException($"Sales Delivery {id} is already voided");

            if (existing.Status == AppEnum.StatusDocument.Close.ToString())
                throw new InvalidOperationException($"Sales Delivery {id} is closed and cannot be voided");

            if (existing.SalesDeliveryDetails.Any(d => d.QtyReturnedBase > 0))
                throw new InvalidOperationException($"Sales Delivery {id} has returned items and cannot be voided, please void Sales Return first");

            await _repo.VoidAsync(id, dto);
        }

        private static SalesDeliveryDto MapToDto(SalesDelivery data)
        {
            return new SalesDeliveryDto
            {
                SalesDeliveryID = data.SalesDeliveryID,
                SalesDeliveryNo = data.SalesDeliveryNo,
                SalesOrderID = data.SalesOrderID,
                SalesOrderNo = data.SalesOrderNo,
                LocationID = data.LocationID,
                LocationCode = data.LocationCode,
                LocationName = data.LocationName,
                CustomerID = data.CustomerID,
                CustomerCode = data.CustomerCode ?? string.Empty,
                CustomerName = data.CustomerName ?? string.Empty,
                DeliveryDate = data.DeliveryDate,
                TotalAmount = data.TotalAmount,
                Status = data.Status,
                Details = data.SalesDeliveryDetails?.Select(d => new SalesDeliveryDetailDto
                {
                    SalesDeliveryDetailID = d.SalesDeliveryDetailID,
                    SalesDeliveryID = d.SalesDeliveryID,
                    ProductID = d.ProductID,
                    ProductCode = d.ProductCode ?? string.Empty,
                    ProductName = d.ProductName ?? string.Empty,
                    UomID = d.UoMDeliveryID,
                    UomCode = d.UoMDeliveryCode,
                    UomName = d.UoMDeliveryName,
                    QtyDelivered = d.QtyDelivered,
                    PricePerUom = d.PricePerUoM,
                    QtyReturned = d.QtyReturned
                }).ToList() ?? new List<SalesDeliveryDetailDto>()
            };
        }

        // Sales Return
        public async Task<IEnumerable<SalesDeliveryDto>> GetAvailableSDsAsync()
        {
            var entity = await _repo.GetAvailableSDsAsync();
            return entity.Select(MapToDto);
        }
    }
}

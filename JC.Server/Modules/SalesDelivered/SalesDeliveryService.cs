using JC.Server.Models;
using JC.Server.Modules.Locations;
using JC.Server.Modules.Products;
using JC.Server.Modules.SalesOrders;
using JC.Server.Modules.Customers;
using JC.Server.Services;
using static JC.Server.Data.GenericClass;

namespace JC.Server.Modules.SalesDeliveries
{
    public class SalesDeliveryService : ISalesDeliveryService
    {
        private readonly ISalesDeliveryRepository _repo;
        private readonly ISalesOrderRepository _salesOrderRepo;
        private readonly IProductRepository _productRepo;
        private readonly ICustomerRepository _customerRepo;
        private readonly ILocationRepository _locationRepo;
        private readonly ICurrentUserService _currentUser;

        public SalesDeliveryService(
            ISalesDeliveryRepository repo,
            ISalesOrderRepository salesOrderRepo,
            IProductRepository productRepo,
            ICustomerRepository customerRepo,
            ILocationRepository locationRepo,
            ICurrentUserService currentUser)
        {
            _repo = repo;
            _salesOrderRepo = salesOrderRepo;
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

                details.Add(new SalesDeliveryDetail
                {
                    ProductID = d.ProductID,
                    ProductCode = product.ProductCode,
                    ProductName = product.ProductName,
                    UoMDeliveryID = d.UomID,
                    UoMDeliveryCode = product.BaseUom.UomCode,
                    UoMDeliveryName = product.BaseUom.UomName,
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

        public async Task UpdateAsync(int id, UpdateSalesDeliveryDto dto)
        {
            var entity = await _repo.GetByIdAsync(id);
            if (entity == null)
                throw new KeyNotFoundException("Sales Delivery not found");
            
            var currentUserName = _currentUser.GetCurrentUserName();

            var location = await _locationRepo.GetByIdAsync(dto.LocationID);
            if (location == null)
                throw new KeyNotFoundException($"Location {dto.LocationID} not found");

            var customer = await _customerRepo.GetByIdAsync(dto.CustomerID);
            if (customer == null)
                throw new KeyNotFoundException($"Customer {dto.CustomerID} not found");

            var details = new List<SalesDeliveryDetail>();


            foreach (var d in dto.Details)
            {
                var product = await _productRepo.GetByIdAsync(d.ProductID);

                if (product == null)
                    throw new KeyNotFoundException($"Product {d.ProductID} not found");

                var productuom = product.ProductUoMs.FirstOrDefault(p => p.ProductID == id && p.UomID == d.UomID);
                if (productuom == null)
                    throw new KeyNotFoundException($"Product {d.ProductID} with UomID: {d.UomID} not found");

                details.Add(new SalesDeliveryDetail
                {
                    SalesDeliveryDetailID = d.SalesDeliveryDetailID ?? 0,
                    SalesDeliveryID = id,
                    ProductID = d.ProductID,
                    ProductCode = product.ProductCode,
                    ProductName = product.ProductName,
                    QtyDelivered = d.Qty,
                    QtyDeliveredBase = (int)(d.Qty * productuom.ConversionFactor),
                    PricePerUoM = d.PricePerUoM
                });
            }

            // No need to calculate total amount here
            // The SP will calculate it from the details JSON
            entity.CustomerID = dto.CustomerID;
            entity.CustomerCode = customer.CustomerCode;
            entity.CustomerName = customer.CustomerName;
            entity.DeliveryDate = dto.DeliveryDate;
            entity.Status = dto.Status;
            entity.UpdatedAt = DateTime.UtcNow;
            entity.UpdatedBy = currentUserName;
            // Update details
            entity.SalesDeliveryDetails = details;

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
            if (entity == null) throw new KeyNotFoundException("Sales Delivery not found");

            await _repo.DeleteAsync(entity);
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
                    Qty = d.QtyDelivered,
                    PricePerUom = d.PricePerUoM,
                }).ToList() ?? new List<SalesDeliveryDetailDto>()
            };
        }

        // Sales Return
        public async Task<IEnumerable<SalesDeliveryDto>> GetAvailableDOsAsync()
        {
            var entity = await _repo.GetAvailableDOsAsync();
            return entity.Select(MapToDto);
        }
    }
}

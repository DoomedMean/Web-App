using JC.Server.Models;
using JC.Server.Modules.Master.Customers;
using JC.Server.Modules.Master.Locations;
using JC.Server.Modules.Master.Products;
using JC.Server.Modules.Sales.CustomerOrders;
using JC.Server.Services;
using JC.Server.Shared.Classes;
using JC.Server.Shared.DTOs;
using static JC.Server.Shared.DTOs.Pagination;

namespace JC.Server.Modules.Sales.SalesOrders
{
    public class SalesOrderService : ISalesOrderService
    {
        private readonly ISalesOrderRepository _repo;
        private readonly IProductRepository _productRepo;
        private readonly ICustomerRepository _customerRepo;
        private readonly ILocationRepository _locationRepo;
        private readonly ICustomerOrderRepository _customerOrderRepo;
        private readonly ICurrentUserService _currentUser;

        public SalesOrderService(
            ISalesOrderRepository repo,
            IProductRepository productRepo,
            ICustomerRepository customerRepo,
            ILocationRepository locationRepo,
            ICustomerOrderRepository customerOrderRepo,
            ICurrentUserService currentUser)
        {
            _repo = repo;
            _productRepo = productRepo;
            _customerRepo = customerRepo;
            _locationRepo = locationRepo;
            _customerOrderRepo = customerOrderRepo;
            _currentUser = currentUser;
        }

        public async Task<IEnumerable<SalesOrderDto>> GetAllAsync()
        {
            var entity = await _repo.GetAllAsync();
            var ecoEntity = await _customerOrderRepo.GetAllOrderAsync();
            return entity.Select(MapToDto);
        }

        public async Task<PaginationResult<SalesOrderDto>> GetByPageAsync(SalesOrderFilterRequest request)
        {
            var entity = await _repo.GetByPageAsync(
                request.Page, request.PageSize, request.SearchTerm,
                request.CustomerID, request.Status,
                request.OrderDateFrom, request.OrderDateTo);
            return new PaginationResult<SalesOrderDto>
            {
                Items = entity.Items.Select(MapToDto).ToList(),
                TotalCount = entity.TotalCount,
                Page = entity.Page,
                PageSize = entity.PageSize
            };
        }

        public async Task<SalesOrderDto?> GetByIdAsync(int id)
        {
            var entity = await _repo.GetByIdAsync(id);
            if (entity == null) return null;
            return MapToDto(entity);
        }

        public async Task<SalesOrderDto> CreateAsync(CreateSalesOrderDto dto)
        {
            // No need to generate Transaction Number here anymore!
            // The stored procedure will handle it in ONE atomic transaction
            // This prevents race condition even with 5 concurrent clients

            var now = DateTime.UtcNow;
            var currentUserName = _currentUser.GetCurrentUserName();

            var location = await _locationRepo.GetByIdAsync(dto.LocationID);
            if (location == null)
                throw new KeyNotFoundException($"Location {dto.LocationID} not found");

            var customer = await _customerRepo.GetByIdAsync(dto.CustomerID);
            if (customer == null)
                    throw new KeyNotFoundException($"Customer {dto.CustomerID} not found");

            var details = new List<SalesOrderDetail>();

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

                details.Add(new SalesOrderDetail
                {
                    ProductID = d.ProductID,
                    ProductCode = product.ProductCode,
                    ProductName = product.ProductName,
                    UoMOrderID = d.UomID,
                    UoMOrderCode = productuom.Uom.UomCode,
                    UoMOrderName = productuom.Uom.UomName,
                    ConversionFactor = productuom.ConversionFactor,
                    QtyOrder = d.Qty,
                    QtyOrderBase = (int)(d.Qty * productuom.ConversionFactor),
                    PricePerUoM = d.PricePerUoM
                });
            }

            if (details.Count <= 0)
                throw new InvalidOperationException("No product provided or product qty is 0");

            // Note: We don't calculate total amount here either
            // The SP will calculate it from the details JSON
            var entity = new SalesOrder
            {
                // TransactionNo will be set by SP
                LocationID = dto.LocationID,
                LocationCode = location.LocationCode,
                LocationName = location.LocationName,
                CustomerID = dto.CustomerID,
                CustomerCode = customer.CustomerCode,
                CustomerName = customer.CustomerName,
                OrderDate = dto.OrderDate,
                TotalAmount = 0, // Will be calculated by SP
                Status = dto.Status,
                CreatedAt = now,
                CreatedBy = currentUserName,
                UpdatedAt = now,
                UpdatedBy = currentUserName,
                SalesOrderDetails = details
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

        public async Task UpdateAsync(int id, UpdateSalesOrderDto dto)
        {
            var entity = await _repo.GetByIdAsync(id);
            if (entity == null)
                throw new KeyNotFoundException("Sales Order not found");

            var currentUserName = _currentUser.GetCurrentUserName();

            var location = await _locationRepo.GetByIdAsync(dto.LocationID);
            if (location == null)
                throw new KeyNotFoundException($"Location {dto.LocationID} not found");

            var customer = await _customerRepo.GetByIdAsync(dto.CustomerID);
            if (customer == null)
                throw new KeyNotFoundException($"Customer {dto.CustomerID} not found");

            var details = new List<SalesOrderDetail>();

            foreach (var d in dto.Details)
            {
                var product = await _productRepo.GetByIdAsync(d.ProductID);

                if (product == null)
                    throw new KeyNotFoundException($"Product {d.ProductID} not found");

                var productuom = product.ProductUoMs.FirstOrDefault(p => p.ProductID == id && p.UomID == d.UomID);
                if (productuom == null)
                    throw new KeyNotFoundException($"Product {d.ProductID} with UomID: {d.UomID} not found");

                details.Add(new SalesOrderDetail
                {
                    SalesOrderDetailID = d.SalesOrderDetailID ?? 0,
                    SalesOrderID = id,
                    ProductID = d.ProductID,
                    ProductCode = product.ProductCode,
                    ProductName = product.ProductName,
                    QtyOrder = d.Qty,
                    QtyOrderBase = (int)(d.Qty * productuom.ConversionFactor),
                    PricePerUoM = d.PricePerUoM
                });
            }

            // No need to calculate total amount here
            // The SP will calculate it from the details JSON
            entity.CustomerID = dto.CustomerID;
            entity.CustomerCode = customer.CustomerCode;
            entity.CustomerName = customer.CustomerName;
            entity.OrderDate = dto.OrderDate;
            entity.Status = dto.Status;
            entity.UpdatedAt = DateTime.UtcNow;
            entity.UpdatedBy = currentUserName;
            // Update details
            entity.SalesOrderDetails = details;

            // SP will:
            // 1. Calculate Total Amount
            // 2. Update Master
            // 3. Delete old details
            // 4. Insert new details
            // All in ONE atomic transaction!
            await _repo.UpdateAsync(entity);
        }

        public async Task VoidAsync(int id, VoidRequest dto)
        {
            var existing = await _repo.GetByIdAsync(id);
            if (existing == null)
                throw new KeyNotFoundException($"Sales Order {id} not found");

            if(existing.Status == AppEnum.StatusDocument.Void.ToString())
                throw new InvalidOperationException($"Sales Order {id} is already voided");

            if(existing.Status == AppEnum.StatusDocument.Close.ToString())
                throw new InvalidOperationException($"Sales Order {id} is closed and cannot be voided");

            if (existing.Status != AppEnum.StatusDocument.Approve.ToString())
                throw new InvalidOperationException($"Sales Order {id} has been processed and cannot be voided");

            await _repo.VoidAsync(id, dto);
        }

        private static SalesOrderDto MapToDto(SalesOrder data)
        {
            return new SalesOrderDto
            {
                SalesOrderID = data.SalesOrderID,
                SalesOrderNo = data.SalesOrderNo,
                LocationID = data.LocationID,
                LocationCode = data.LocationCode,
                LocationName = data.LocationName,
                CustomerID = data.CustomerID,
                CustomerCode = data.CustomerCode ?? string.Empty,
                CustomerName = data.CustomerName ?? string.Empty,
                OrderDate = data.OrderDate,
                TotalAmount = data.TotalAmount,
                Status = data.Status,
                Details = data.SalesOrderDetails?.Select(d => new SalesOrderDetailDto
                {
                    SalesOrderDetailID = d.SalesOrderDetailID,
                    SalesOrderID = d.SalesOrderID,
                    ProductID = d.ProductID,
                    ProductCode = d.ProductCode ?? string.Empty,
                    ProductName = d.ProductName ?? string.Empty,
                    UomID = d.UoMOrderID,
                    UomCode = d.UoMOrderCode,
                    UomName = d.UoMOrderName,
                    QtyOrder = d.QtyOrder,
                    QtyDelivered = d.QtyDelivered,
                    PricePerUom = d.PricePerUoM,
                }).ToList() ?? new List<SalesOrderDetailDto>()
            };
        }

        // Sales Delivery
        public async Task<IEnumerable<SalesOrderDto>> GetAvailableSOsAsync()
        {
            var entity = await _repo.GetAvailableSOsAsync();
            return entity.Select(MapToDto);
        }
    }
}

using JC.Server.Models;
using JC.Server.Modules.Master.Customers;
using JC.Server.Modules.Master.Locations;
using JC.Server.Modules.Master.Products;
using JC.Server.Modules.StoreCarts;
using JC.Server.Modules.Users;
using JC.Server.Shared.Classes;
using System.Text.Json;

namespace JC.Server.Modules.Sales.CustomerOrders
{
    public class CustomerOrderService : ICustomerOrderService
    {
        private readonly ICustomerOrderRepository _repo;
        private readonly IStoreCartRepository _cartRepo;
        private readonly IProductRepository _productRepo;
        private readonly ICustomerRepository _customerRepo;
        private readonly ILocationRepository _locationRepo;
        private readonly IUserRepository _userRepo;

        public CustomerOrderService(
            ICustomerOrderRepository repo,
            IStoreCartRepository cartRepo,
            IProductRepository productRepo,
            ICustomerRepository customerRepo,
            ILocationRepository locationRepo,
            IUserRepository userRepo)
        {
            _repo = repo;
            _productRepo = productRepo;
            _cartRepo = cartRepo;
            _customerRepo = customerRepo;
            _locationRepo = locationRepo;
            _userRepo = userRepo;
        }

        #region
        public async Task<CustomerOrderDto> CreateAsync(CreateCustomerOrderDto dto)
        {
            // No need to generate Transaction Number here anymore!
            // The stored procedure will handle it in ONE atomic transaction
            // This prevents race condition even with 5 concurrent clients

            var now = DateTime.UtcNow;

            Guid.TryParse(dto.CustomerAccountID, out Guid customerAccountId);
            var customer = await _userRepo.GetStoreCustomerAccountByGuidAsync(customerAccountId);
            if (customer == null)
                throw new KeyNotFoundException($"Your account not found");

            var address = await _userRepo.GetStoreCustomerAddressByIdAsync(dto.StoreCustomerAddressID);
            if (address == null)
                throw new KeyNotFoundException($"Address not found");

            var cartItems = await _cartRepo.GetByIdAsync(customer.StoreCustomerID);
            if (cartItems == null || cartItems.Count() == 0)
                throw new InvalidOperationException("Your cart is empty");

            var cartSummary = await _cartRepo.GetCartSummaryAsync(customer.StoreCustomerID);
            if (cartSummary == null)
                throw new InvalidOperationException("Your summary is not found");

            var details = new List<StoreCustomerOrderDetail>();

            foreach (var d in cartItems)
            {
                details.Add(new StoreCustomerOrderDetail
                {
                    ProductID = d.ProductID,
                    ProductCode = d.ProductCode,
                    ProductName = d.ProductName,
                    UomID = d.UomID,
                    UomCode = d.UomCode,
                    UomName = d.UomName,
                    Qty = d.Qty,
                    PricePerUom = d.PricePerUom,
                    TotalPriceItem = d.TotalPriceItem,
                    UpdatedAt = now
                });
            }

            // Note: We don't calculate total amount here either
            // The SP will calculate it from the details JSON
            var entity = new StoreCustomerOrder
            {
                // TransactionNo will be set by SP
                StoreCustomerID = customer.StoreCustomerID,
                ReceiverName = dto.ReceiverName,
                TotalDiscount = cartSummary.TotalDiscount,
                TotalPrice = cartSummary.TotalPrice,
                FinalPrice = cartSummary.FinalPrice,
                StoreCustomerAddressID = dto.StoreCustomerAddressID,
                Address = address.Address,
                PhoneNumber = dto.ReceiverPhoneNumber,
                PaymentMethod = dto.PaymentMethod,
                Note = dto.Note,
                Status = dto.Status,
                CreatedAt = now,
                UpdatedAt = now,
                StoreCustomerOrderDetails = details
            };

            // SP will:
            // 1. Generate Transaction Number (with lock)
            // 2. Calculate Total Amount
            // 3. Insert Master
            // 4. Insert Details
            // All in ONE atomic transaction!
            await _repo.AddAsync(entity, customer.StoreCustomerAccountName, customer.StoreCustomerAccountID);

            return MapToDto(entity, customerAccountId);
        }
        public async Task<StockDeductionResult> UpdateOrderAsync(string StoreCustomerID, string TransactionNo, string Status)
        {
            Guid.TryParse(StoreCustomerID, out Guid customerAccountId);
            var customer = await _userRepo.GetStoreCustomerAccountByGuidAsync(customerAccountId);
            if (customer == null)
                throw new KeyNotFoundException($"Your account not found");

            var entity = await _repo.GetStoreCustomerOrderByTransactionNo(customer.StoreCustomerID, TransactionNo);
            if (entity == null)
                throw new KeyNotFoundException($"Transaction No not found");

            // Statuses that do NOT require stock deduction
            var noDeductionStatuses = new HashSet<string>
            {
                AppEnum.StoreStatusOrder.Active.ToString(),
                AppEnum.StoreStatusOrder.WaitingPayment.ToString(),
                AppEnum.StoreStatusOrder.VerifyingPayment.ToString(),
                AppEnum.StoreStatusOrder.Paid.ToString()
            };

            if (noDeductionStatuses.Contains(Status) && entity.IsStockDeducted)
            {
                throw new InvalidOperationException($"Quantity has been deducted, can't be change to {Status}");
            }

            else if (!noDeductionStatuses.Contains(Status) && !entity.IsStockDeducted)
            {
                var (success, insufficientJson) = await _repo.DeductStockAsync(
                    entity.StoreCustomerOrderID, 1, customer.StoreCustomerAccountName);

                if (!success)
                {
                    var items = string.IsNullOrEmpty(insufficientJson)
                        ? new List<InsufficientStockItem>()
                        : JsonSerializer.Deserialize<List<InsufficientStockItem>>(insufficientJson,
                            new JsonSerializerOptions { PropertyNameCaseInsensitive = true }) ?? new List<InsufficientStockItem>();
                    return new StockDeductionResult { Success = false, InsufficientItems = items };
                }

                entity.IsStockDeducted = true;
            }

            entity.Status = Status;
            entity.UpdatedAt = DateTime.Now;
            await _repo.UpdateAsync(entity);

            return new StockDeductionResult { Success = true };
        }
        public async Task<IEnumerable<CustomerOrderDto>> GetAllOrdersAsync()
        {
            var orders = await _repo.GetAllOrderAsync();
            if (orders == null || !orders.Any()) return new List<CustomerOrderDto>();

            var results = new List<CustomerOrderDto>();

            foreach (var order in orders)
            {
                var user = await _userRepo.GetStoreCustomerAccountByIdAsync(order.StoreCustomerID);
                results.Add(MapToDto(order, user!.StoreCustomerAccountID));
            }

            return results;
        }

        public async Task<CustomerOrderDto?> GetOrderByIdAsync(int StoreCustomerOrderID)
        {
            var entity = await _repo.GetStoreCustomerOrderById(StoreCustomerOrderID);
            if (entity == null) return null;

            var user = await _userRepo.GetStoreCustomerAccountByIdAsync(entity.StoreCustomerID);
            return MapToDto(entity, user!.StoreCustomerAccountID);
        }

        public async Task<CustomerOrderDto> CreateAdminOrderAsync(CreateAdminOrderDto dto)
        {
            var now = DateTime.UtcNow;

            Guid.TryParse(dto.StoreCustomerAccountID, out Guid id);
            var cust = await _userRepo.GetStoreCustomerAccountByGuidAsync(id);
            if (cust == null)
                throw new KeyNotFoundException("Customer not found");

            var address = await _userRepo.GetStoreCustomerAddressByIdAsync(dto.StoreCustomerAddressID);
            if (address == null)
                throw new KeyNotFoundException("Address not found");

            var details = dto.Details.Select(d => new StoreCustomerOrderDetail
            {
                ProductID = d.ProductID,
                ProductCode = d.ProductCode,
                ProductName = d.ProductName,
                UomID = d.UomID,
                UomCode = d.UomCode,
                UomName = d.UomName,
                Qty = d.Qty,
                PricePerUom = d.PricePerUom,
                TotalPriceItem = d.Qty * d.PricePerUom,
                UpdatedAt = now
            }).ToList();

            decimal totalPrice = details.Sum(d => d.TotalPriceItem);

            var entity = new StoreCustomerOrder
            {
                StoreCustomerID = cust.StoreCustomerID,
                ReceiverName = dto.ReceiverName,
                TotalDiscount = 0,
                TotalPrice = totalPrice,
                FinalPrice = totalPrice,
                StoreCustomerAddressID = dto.StoreCustomerAddressID,
                Address = address.Address,
                PhoneNumber = dto.ReceiverPhoneNumber,
                PaymentMethod = dto.PaymentMethod,
                Note = dto.Note,
                Status = dto.Status,
                CreatedAt = now,
                UpdatedAt = now,
                StoreCustomerOrderDetails = details
            };

            await _repo.AddAsync(entity, cust.StoreCustomerAccountName, cust.StoreCustomerAccountID);
            return MapToDto(entity, id);
        }
        public async Task<IEnumerable<CustomerOrderDto>> GetAllOrderByIdAsync(string CustomerAccountID)
        {
            Guid.TryParse(CustomerAccountID, out Guid customerAccountId);
            var customer = await _userRepo.GetStoreCustomerAccountByGuidAsync(customerAccountId);
            if (customer == null)
                throw new KeyNotFoundException($"Your account not found");

            var entity = await _repo.GetAllOrderByCustomerIdAsync(customer.StoreCustomerID);

            if (entity == null || !entity.Any()) return new List<CustomerOrderDto>();

            return entity.Select(c => MapToDto(c, customerAccountId));
        }
        private static CustomerOrderDto MapToDto(StoreCustomerOrder data, Guid StoreCustomerAccountID)
        {
            return new CustomerOrderDto
            {
                StoreCustomerOrderID = data.StoreCustomerOrderID,
                StoreCustomerAccountID = StoreCustomerAccountID.ToString(),
                StoreCustomerOrderNo = data.StoreCustomerOrderNo,
                ReceiverName = data.ReceiverName,
                ReceiverPhoneNumber = data.PhoneNumber,
                ReceiverAddress = data.Address,
                PaymentMethod = data.PaymentMethod,
                Note = data.Note,
                TotalDiscount = data.TotalDiscount,
                TotalPrice = data.TotalPrice,
                FinalPrice = data.FinalPrice,
                Status = data.Status,
                CreatedAt = data.CreatedAt,
                details = data.StoreCustomerOrderDetails?.Select(d => new StoreCustomerOrderDetailDto
                {
                    ProductCode = d.ProductCode,
                    ProductName = d.ProductName,
                    UomCode = d.UomCode,
                    UomName = d.UomName,
                    Qty = d.Qty,
                    PricePerUom = d.PricePerUom,
                    TotalPriceItem = d.TotalPriceItem
                }).ToList()
            };
        }
        #endregion

        #region Comment
        //public async Task<PaginationResult<CustomerOrderDto>> GetByPageAsync(CustomerOrderFilterRequest request)
        //{
        //    var entity = await _repo.GetByPageAsync(
        //        request.Page, request.PageSize, request.SearchTerm,
        //        request.CustomerID, request.Status,
        //        request.OrderDateFrom, request.OrderDateTo);
        //    return new PaginationResult<CustomerOrderDto>
        //    {
        //        Items = entity.Items.Select(MapToDto).ToList(),
        //        TotalCount = entity.TotalCount,
        //        Page = entity.Page,
        //        PageSize = entity.PageSize
        //    };
        //}

        //public async Task UpdateAsync(int id, UpdateCustomerOrderDto dto)
        //{
        //    var entity = await _repo.GetByIdAsync(id);
        //    if (entity == null)
        //        throw new KeyNotFoundException("Sales Order not found");

        //    var currentUserName = _currentUser.GetCurrentUserName();

        //    var location = await _locationRepo.GetByIdAsync(dto.LocationID);
        //    if (location == null)
        //        throw new KeyNotFoundException($"Location {dto.LocationID} not found");

        //    var customer = await _customerRepo.GetByIdAsync(dto.CustomerID);
        //    if (customer == null)
        //        throw new KeyNotFoundException($"Customer {dto.CustomerID} not found");

        //    var details = new List<SalesOrderDetail>();

        //    foreach (var d in dto.Details)
        //    {
        //        var product = await _productRepo.GetByIdAsync(d.ProductID);

        //        if (product == null)
        //            throw new KeyNotFoundException($"Product {d.ProductID} not found");

        //        var productuom = product.ProductUoMs.FirstOrDefault(p => p.ProductID == id && p.UomID == d.UomID);
        //        if (productuom == null)
        //            throw new KeyNotFoundException($"Product {d.ProductID} with UomID: {d.UomID} not found");

        //        details.Add(new SalesOrderDetail
        //        {
        //            SalesOrderDetailID = d.SalesOrderDetailID ?? 0,
        //            SalesOrderID = id,
        //            ProductID = d.ProductID,
        //            ProductCode = product.ProductCode,
        //            ProductName = product.ProductName,
        //            QtyOrder = d.Qty,
        //            QtyOrderBase = (int)(d.Qty * productuom.ConversionFactor),
        //            PricePerUoM = d.PricePerUoM
        //        });
        //    }

        //    // No need to calculate total amount here
        //    // The SP will calculate it from the details JSON
        //    entity.CustomerID = dto.CustomerID;
        //    entity.CustomerCode = customer.CustomerCode;
        //    entity.CustomerName = customer.CustomerName;
        //    entity.OrderDate = dto.OrderDate;
        //    entity.Status = dto.Status;
        //    entity.UpdatedAt = DateTime.UtcNow;
        //    entity.UpdatedBy = currentUserName;
        //    // Update details
        //    entity.SalesOrderDetails = details;

        //    // SP will:
        //    // 1. Calculate Total Amount
        //    // 2. Update Master
        //    // 3. Delete old details
        //    // 4. Insert new details
        //    // All in ONE atomic transaction!
        //    await _repo.UpdateAsync(entity);
        //}
        #endregion
    }
}

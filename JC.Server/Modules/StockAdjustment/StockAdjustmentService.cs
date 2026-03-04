using JC.Server.Models;
using JC.Server.Modules.Locations;
using JC.Server.Modules.Products;
using JC.Server.Modules.Reasons;
using JC.Server.Services;
using static JC.Server.Data.GenericClass;

namespace JC.Server.Modules.StockAdjustments
{
    public class StockAdjustmentService : IStockAdjustmentService
    {
        private readonly IStockAdjustmentRepository _repo;
        private readonly IReasonRepository _reasonRepo;
        private readonly ILocationRepository _locationRepo;
        private readonly IProductRepository _productRepo;
        private readonly ICurrentUserService _currentUser;

        public StockAdjustmentService(
            IStockAdjustmentRepository repo,
            IReasonRepository reasonRepo,
            ILocationRepository locationRepo,
            IProductRepository productRepo,
            ICurrentUserService currentUser)
        {
            _repo = repo;
            _reasonRepo = reasonRepo;
            _locationRepo = locationRepo;
            _productRepo = productRepo;
            _currentUser = currentUser;
        }

        public async Task<IEnumerable<StockAdjustmentDto>> GetAllAsync()
        {
            var entity = await _repo.GetAllAsync();
            return entity.Select(MapToDto);
        }

        public async Task<PaginationResult<StockAdjustmentDto>> GetByPageAsync(StockAdjustmentFilterRequest request)
        {
            var entity = await _repo.GetByPageAsync(
                request.Page, request.PageSize, request.SearchTerm,
                request.LocationID, request.AdjustmentDateFrom, request.AdjustmentDateTo);

            return new PaginationResult<StockAdjustmentDto>
            {
                Items = entity.Items.Select(MapToDto).ToList(),
                TotalCount = entity.TotalCount,
                Page = entity.Page,
                PageSize = entity.PageSize
            };
        }

        public async Task<StockAdjustmentDto?> GetByIdAsync(int id)
        {
            var entity = await _repo.GetByIdAsync(id);
            if (entity == null) return null;
            return MapToDto(entity);
        }

        public async Task<StockAdjustmentDto> CreateAsync(CreateStockAdjustmentDto dto)
        {
            // No need to generate Transaction Number here anymore!
            // The stored procedure will handle it in ONE atomic transaction
            // This prevents race condition even with 5 concurrent clients

            var now = DateTime.UtcNow;
            var currentUserName = _currentUser.GetCurrentUserName();

            var location = await _locationRepo.GetByIdAsync(dto.LocationID);
            if (location == null)
                throw new KeyNotFoundException($"Location {dto.LocationID} not found");

            var reason = await _reasonRepo.GetByIdAsync(dto.ReasonID);
            if (reason == null)
                throw new KeyNotFoundException($"Reason {dto.ReasonID} not found");

            var details = new List<StockAdjustmentDetail>();

            foreach (var d in dto.Details)
            {
                // Await conversion factor dari repository
                var product = await _productRepo.GetByIdAsync(d.ProductID);

                if (product == null)
                    throw new KeyNotFoundException($"Product {d.ProductID} not found");

                details.Add(new StockAdjustmentDetail
                {
                    ProductID = d.ProductID,
                    ProductCode = product.ProductCode,
                    ProductName = product.ProductName,
                    QtyBase = (d.AdjustmentType.ToUpperInvariant().Trim() == "INCREASE") ? Math.Abs(d.QtyBase) : -Math.Abs(d.QtyBase),
                });
            }

            // Note: We don't calculate total amount here either
            // The SP will calculate it from the details JSON
            var entity = new StockAdjustment
            {
                // TransactionNo will be set by SP
                LocationID = dto.LocationID,
                LocationCode = location.LocationCode,
                LocationName = location.LocationName,
                ReasonID = dto.ReasonID,
                ReasonCode = reason.ReasonCode,
                ReasonName = reason.ReasonName,
                Description = dto.Description,
                CreatedAt = now,
                CreatedBy = currentUserName,
                StockAdjustmentDetails = details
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

        public async Task UpdateAsync(int id, UpdateStockAdjustmentDto dto)
        {
            var entity = await _repo.GetByIdAsync(id);
            if (entity == null)
                throw new KeyNotFoundException("Stock Adjustment not found");

            var currentUserName = _currentUser.GetCurrentUserName();

            var location = await _locationRepo.GetByIdAsync(dto.LocationID);
            if (location == null)
                throw new KeyNotFoundException($"Location {dto.LocationID} not found");

            var reason = await _reasonRepo.GetByIdAsync(dto.ReasonID);
            if (reason == null)
                throw new KeyNotFoundException($"Reason {dto.ReasonID} not found");

            var details = new List<StockAdjustmentDetail>();

            foreach (var d in dto.Details)
            {
                var product = await _productRepo.GetByIdAsync(d.ProductID);

                if (product == null)
                    throw new KeyNotFoundException($"Product {d.ProductID} not found");
            }

            // No need to calculate total amount here
            // The SP will calculate it from the details JSON
            entity.ReasonID = dto.ReasonID;
            entity.ReasonCode = reason.ReasonCode;
            entity.ReasonName = reason.ReasonName;
            entity.Description = dto.Description;

            // Update details
            entity.StockAdjustmentDetails = dto.Details.Select(d => new StockAdjustmentDetail
            {
                StockAdjustmentDetailID = d.StockAdjustmentDetailID ?? 0,
                StockAdjustmentID = id,
                ProductID = d.ProductID,
                //ProductCode = ,
                QtyBase = d.QtyBase,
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
            if (entity == null) throw new KeyNotFoundException("Purchase Receipt not found");

            await _repo.DeleteAsync(entity);
        }

        private static StockAdjustmentDto MapToDto(StockAdjustment data)
        {
            return new StockAdjustmentDto
            {
                StockAdjustmentID = data.StockAdjustmentID,
                StockAdjustmentNo = data.StockAdjustmentNo,
                LocationID = data.LocationID,
                LocationCode = data.LocationCode,
                LocationName = data.LocationName,
                ReasonID = data.ReasonID,
                ReasonCode = data.ReasonCode ?? string.Empty,
                ReasonName = data.ReasonName ?? string.Empty,
                Description = data.Description,
                CreatedAt = data.CreatedAt,
                Details = data.StockAdjustmentDetails?.Select(d => new StockAdjustmentDetailDto
                {
                    StockAdjustmentDetailID = d.StockAdjustmentDetailID,
                    StockAdjustmentID = d.StockAdjustmentID,
                    ProductID = d.ProductID,
                    ProductCode = d.ProductCode ?? string.Empty,
                    ProductName = d.ProductName ?? string.Empty,
                    QtyBase = d.QtyBase
                }).ToList() ?? new List<StockAdjustmentDetailDto>()
            };
        }
    }
}

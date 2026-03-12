using JC.Server.Models;
using JC.Server.Modules.Master.Locations;
using JC.Server.Modules.Master.Products;
using JC.Server.Modules.Master.Reasons;
using JC.Server.Modules.Stock.Opnames;
using JC.Server.Services;
using JC.Server.Shared.Classes;
using JC.Server.Shared.DTOs;
using static JC.Server.Shared.DTOs.Pagination;

namespace JC.Server.Modules.Stock.StockOpnames
{
    public class StockOpnameService : IStockOpnameService
    {
        private readonly IStockOpnameRepository _repo;
        private readonly IReasonRepository _reasonRepo;
        private readonly ILocationRepository _locationRepo;
        private readonly IProductRepository _productRepo;
        private readonly ICurrentUserService _currentUser;

        public StockOpnameService(
            IStockOpnameRepository repo,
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

        public async Task<IEnumerable<StockOpnameDto>> GetAllAsync()
        {
            var entity = await _repo.GetAllAsync();
            return entity.Select(MapToDto);
        }

        public async Task<PaginationResult<StockOpnameDto>> GetByPageAsync(StockOpnameFilterRequest request)
        {
            var entity = await _repo.GetByPageAsync(
                request.Page, request.PageSize, request.SearchTerm,
                request.LocationID, request.dateFrom, request.dateTo);

            return new PaginationResult<StockOpnameDto>
            {
                Items = entity.Items.Select(MapToDto).ToList(),
                TotalCount = entity.TotalCount,
                Page = entity.Page,
                PageSize = entity.PageSize
            };
        }

        public async Task<StockOpnameDto?> GetByIdAsync(int id)
        {
            var entity = await _repo.GetByIdAsync(id);
            if (entity == null) return null;
            return MapToDto(entity);
        }

        public async Task<StockOpnameDto> CreateAsync(CreateStockOpnameDto dto)
        {
            // No need to generate Transaction Number here anymore!
            // The stored procedure will handle it in ONE atomic transaction
            // This prevents race condition even with 5 concurrent clients

            var now = DateTime.UtcNow;
            var currentUserName = _currentUser.GetCurrentUserName();

            var location = await _locationRepo.GetByIdAsync(dto.LocationID);
            if (location == null)
                throw new KeyNotFoundException($"Location {dto.LocationID} not found");

            var details = new List<StockOpnameDetail>();

            foreach (var d in dto.Details)
            {
                // Await conversion factor dari repository
                var product = await _productRepo.GetByIdAsync(d.ProductID);

                if (product == null)
                    throw new KeyNotFoundException($"Product {d.ProductID} not found");

                details.Add(new StockOpnameDetail
                {
                    ProductID = d.ProductID,
                    ProductCode = product.ProductCode,
                    ProductName = product.ProductName,
                    QtyBase = d.QtyBase,
                });
            }

            // Note: We don't calculate total amount here either
            // The SP will calculate it from the details JSON
            var entity = new StockOpname
            {
                // TransactionNo will be set by SP
                LocationID = dto.LocationID,
                LocationCode = location.LocationCode,
                LocationName = location.LocationName,
                //Description = dto.Description,
                CreatedAt = now,
                CreatedBy = currentUserName,
                StockOpnameDetails = details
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
                throw new KeyNotFoundException($"Stock Opname {id} not found");

            //if (existing.Status == AppEnum.StatusDocument.Void.ToString())
            //    throw new InvalidOperationException($"Purchase Receipt {id} is already voided");

            await _repo.VoidAsync(id, dto);
        }

        private static StockOpnameDto MapToDto(StockOpname data)
        {
            return new StockOpnameDto
            {
                StockOpnameID = data.StockOpnameID,
                StockOpnameNo = data.StockOpnameNo,
                LocationID = data.LocationID,
                LocationCode = data.LocationCode,
                LocationName = data.LocationName,
                //Description = data.Description,
                CreatedAt = data.CreatedAt,
                Details = data.StockOpnameDetails?.Select(d => new StockOpnameDetailDto
                {
                    StockOpnameDetailID = d.StockOpnameDetailID,
                    StockOpnameID = d.StockOpnameID,
                    ProductID = d.ProductID,
                    ProductCode = d.ProductCode ?? string.Empty,
                    ProductName = d.ProductName ?? string.Empty,
                    QtyBase = d.QtyBase
                }).ToList() ?? new List<StockOpnameDetailDto>()
            };
        }
    }
}

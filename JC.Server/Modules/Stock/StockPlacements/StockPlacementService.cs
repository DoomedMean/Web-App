using JC.Server.Models;
using JC.Server.Services;
using static JC.Server.Shared.DTOs.Pagination;

namespace JC.Server.Modules.Stock.StockPlacements
{
    public class StockPlacementService : IStockPlacementService
    {
        private readonly IStockPlacementRepository _repo;
        private readonly ICurrentUserService _currentUser;

        public StockPlacementService(
            IStockPlacementRepository repo,
            ICurrentUserService currentUser)
        {
            _repo = repo;
            _currentUser = currentUser;
        }

        public async Task<IEnumerable<StockPlacementDto>> GetAllAsync()
        {
            var entity = await _repo.GetAllAsync();
            return entity.Select(MapToDto);
        }

        public async Task<PaginationResult<StockPlacementDto>> GetByPageAsync(StockPlacementFilterRequest request)
        {
            if (request.LocationID <= 0)
            {
                throw new ArgumentException("LocationID must be provided.");
            }

            var entity = await _repo.GetByPageAsync(
                request.Page, request.PageSize, 
                request.SearchTerm, request.BinID, request.LocationID
                );

            return new PaginationResult<StockPlacementDto>
            {
                Items = entity.Items.Select(MapToDto).ToList(),
                TotalCount = entity.TotalCount,
                Page = entity.Page,
                PageSize = entity.PageSize
            };
        }

        private static StockPlacementDto MapToDto(StockPlacement data)
        {
            return new StockPlacementDto
            {
                BinID = data.BinID,
                BinName = data.Bin?.BinName ?? string.Empty,
                LocationID = data.LocationID,
                LocationCode = data.Location?.LocationCode ?? string.Empty,
                LocationName = data.Location?.LocationName ?? string.Empty,
                ProductID = data.ProductID,
                ProductCode = data.Product?.ProductCode ?? string.Empty,
                ProductName = data.Product?.ProductName ?? string.Empty,
                QtyBase = data.QtyBase,
            };
        }
    }
}

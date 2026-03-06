using JC.Server.Models;
using JC.Server.Services;
using static JC.Server.Shared.DTOs.Pagination;

namespace JC.Server.Modules.Stock.StockInformation
{
    public class StockInformationService : IStockInformationService
    {
        private readonly IStockInformationRepository _repo;
        private readonly ICurrentUserService _currentUser;

        public StockInformationService(
            IStockInformationRepository repo,
            ICurrentUserService currentUser)
        {
            _repo = repo;
            _currentUser = currentUser;
        }

        public async Task<IEnumerable<StockInformationDto>> GetAllAsync()
        {
            var entity = await _repo.GetAllAsync();
            return entity.Select(MapToDto);
        }

        public async Task<PaginationResult<StockInformationDto>> GetByPageAsync(StockInformationFilterRequest request)
        {
            if (request.LocationID <= 0)
            {
                throw new ArgumentException("LocationID must be provided.");
            }

            var entity = await _repo.GetByPageAsync(
                request.Page, request.PageSize, 
                request.SearchTerm, request.LocationID
                );

            return new PaginationResult<StockInformationDto>
            {
                Items = entity.Items.Select(MapToDto).ToList(),
                TotalCount = entity.TotalCount,
                Page = entity.Page,
                PageSize = entity.PageSize
            };
        }

        private static StockInformationDto MapToDto(ProductStock data)
        {
            return new StockInformationDto
            {
                LocationID = data.LocationID,
                LocationCode = data.Location?.LocationCode ?? string.Empty,
                LocationName = data.Location?.LocationName ?? string.Empty,
                ProductID = data.ProductID,
                ProductCode = data.Product?.ProductCode ?? string.Empty,
                ProductName = data.Product?.ProductName ?? string.Empty,
                Stock = data.Stock,
                BaseUoM = data.Product?.BaseUom?.UomName ?? string.Empty
            };
        }
    }
}

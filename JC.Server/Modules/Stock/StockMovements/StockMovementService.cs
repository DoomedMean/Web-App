using DocumentFormat.OpenXml.Wordprocessing;
using JC.Server.Models;
using static JC.Server.Shared.DTOs.Pagination;

namespace JC.Server.Modules.Stock.StockMovements
{
    public class StockMovementService : IStockMovementService
    {
        private readonly IStockMovementRepository _repository;

        public StockMovementService(IStockMovementRepository repository)
        {
            _repository = repository;
        }

        public async Task<IEnumerable<StockMovementDto>> GetAllAsync()
        {
            return (await _repository.GetAllAsync()).Select(MapToDto);
        }

        public async Task<PaginationResult<StockMovementDto>> GetByPageAsync(StockMovementFilterRequest request)
        {
            var entity = await _repository.GetByPageAsync(
                request.Page, request.PageSize, request.SearchTerm, 
                request.LocationID, request.TransactionTypeID, 
                request.DateFrom, request.DateTo);

            return new PaginationResult<StockMovementDto>
            {
                Items = entity.Items.Select(MapToDto).ToList(),
                TotalCount = entity.TotalCount,
                Page = entity.Page,
                PageSize = entity.PageSize
            };
        }

        private static StockMovementDto MapToDto(StockMovement entity)
        {
            return new StockMovementDto
            {
                MovementID = entity.MovementID,
                LocationID = entity.LocationID,
                LocationCode = entity.Location.LocationCode,
                LocationName = entity.Location.LocationName,
                ProductID = entity.ProductID,
                ProductCode = entity.Product.ProductCode,
                ProductName = entity.Product.ProductName,
                TransactionTypeID = entity.TransactionTypeID,
                TransactionTypeName = "", // Can be populated from TransactionType if included
                TransactionNo = entity.TransactionNo,
                Qty = entity.Qty,
                MovementDate = entity.CreatedAt,
                CreatedBy = entity.CreatedBy
            };
        }
    }
}

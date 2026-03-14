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

        public async Task<StockPlacementCreateResponse> CreateAsync(CreateStockPlacementDto dto)
        {
            try
            {
                // Validasi input
                if (dto.BinID <= 0 || dto.LocationID <= 0 || dto.ProductID <= 0)
                {
                    return new StockPlacementCreateResponse
                    {
                        Success = false,
                        Message = "BinID, LocationID, dan ProductID harus valid"
                    };
                }

                if (dto.QtyBase <= 0)
                {
                    return new StockPlacementCreateResponse
                    {
                        Success = false,
                        Message = "Quantity harus lebih besar dari 0"
                    };
                }

                var entity = new StockPlacement
                {
                    BinID = dto.BinID,
                    LocationID = dto.LocationID,
                    ProductID = dto.ProductID,
                    QtyBase = dto.QtyBase
                };

                var result = await _repo.CreateAsync(entity);

                return new StockPlacementCreateResponse
                {
                    Success = true,
                    Message = "Stock berhasil ditempatkan di bin",
                    Data = MapToDto(result)
                };
            }
            catch (Exception ex)
            {
                return new StockPlacementCreateResponse
                {
                    Success = false,
                    Message = $"Terjadi kesalahan: {ex.Message}"
                };
            }
        }

        public async Task<StockPlacementCreateResponse> UpdateAsync(UpdateStockPlacementDto dto)
        {
            try
            {
                // Validasi input
                if (dto.BinID <= 0 || dto.LocationID <= 0 || dto.ProductID <= 0)
                {
                    return new StockPlacementCreateResponse
                    {
                        Success = false,
                        Message = "BinID, LocationID, dan ProductID harus valid"
                    };
                }

                if (dto.QtyBase < 0)
                {
                    return new StockPlacementCreateResponse
                    {
                        Success = false,
                        Message = "Quantity tidak boleh negatif"
                    };
                }

                var entity = new StockPlacement
                {
                    BinID = dto.BinID,
                    LocationID = dto.LocationID,
                    ProductID = dto.ProductID,
                    QtyBase = dto.QtyBase
                };

                var result = await _repo.UpdateAsync(entity);

                return new StockPlacementCreateResponse
                {
                    Success = true,
                    Message = "Stock placement berhasil diupdate",
                    Data = MapToDto(result)
                };
            }
            catch (Exception ex)
            {
                return new StockPlacementCreateResponse
                {
                    Success = false,
                    Message = $"Terjadi kesalahan: {ex.Message}"
                };
            }
        }

        public async Task<StockInfoDto> GetStockInfoAsync(int locationID, int productID, int? binID = null)
        {
            var stockInfo = await _repo.GetStockInfoAsync(locationID, productID, binID);

            // Get current bin stock if binID provided
            var currentBinStock = 0;
            if (binID.HasValue)
            {
                var binPlacement = await _repo.GetAvailableStockAsync(binID.Value, locationID, productID);
                currentBinStock = binPlacement?.QtyBase ?? 0;
            }

            return new StockInfoDto
            {
                LocationID = locationID,
                ProductID = productID,
                TotalStock = stockInfo.TotalStock,
                StockInBins = stockInfo.StockInBins,
                Available = stockInfo.Available,
                CurrentBinStock = currentBinStock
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

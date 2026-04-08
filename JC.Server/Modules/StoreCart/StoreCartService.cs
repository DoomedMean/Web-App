using JC.Server.Models;
using JC.Server.Modules.Master.Products;
using JC.Server.Modules.Master.UoMs;
using JC.Server.Modules.Users;
using JC.Server.Shared.Classes;
using JC.Server.Shared.Interfaces;

namespace JC.Server.Modules.StoreCarts
{
    public class StoreCartService : IStoreCartService
    {
        private readonly IStoreCartRepository _repo;
        private readonly IProductRepository _productRepo;
        private readonly IUoMRepository _uomRepo;
        private readonly IUserRepository _userRepo;
        private readonly IUnitOfWork _unitOfWork;

        public StoreCartService(
            IStoreCartRepository repo, 
            IProductRepository productRepo,
            IUoMRepository uomRepo,
            IUserRepository userRepo,
            IUnitOfWork unitOfWork
            )
        {
            _repo = repo;
            _productRepo = productRepo;
            _uomRepo = uomRepo;
            _userRepo = userRepo;
            _unitOfWork = unitOfWork;
        }

        #region Admin

        public async Task<StoreCartSummaryDto?> GetCartItemByIdAsync(string StoreCustomerID)
        {
            Guid.TryParse(StoreCustomerID, out var userId);
            var user = await _userRepo.GetStoreCustomerAccountByGuidAsync(userId);
            if( user == null ) throw new KeyNotFoundException("User not found");

            var cart = await _repo.GetByIdAsync(user.StoreCustomerID);
            if (cart == null) return null;
            //return cart.Select(MapToDto);
            
            var cartSummary = await _repo.GetCartSummaryAsync(user.StoreCustomerID);

            return new StoreCartSummaryDto
            {
                CartItem = cart.Select(MapToDto).ToList(),
                TotalPrice = cartSummary?.TotalPrice,
                FinalPrice = cartSummary?.FinalPrice,
                TotalDiscount = cartSummary?.TotalDiscount,
            };
        }

        public async Task<StoreCartSummaryDto> AddUpdateItemAsync(AddItemStoreCartDto dto)
        {
            Guid.TryParse(dto.StoreCustomerAccountID, out var userId);
            var user = await _userRepo.GetStoreCustomerAccountByGuidAsync(userId);
            if (user == null) throw new KeyNotFoundException("User not found");

            var product = await _productRepo.GetByCodeAsync(dto.ProductCode.Trim());
            if (product == null) throw new KeyNotFoundException("Product not found");

            var uom = await _uomRepo.GetByCodeAsync(dto.UomCode.Trim());
            if (uom == null) throw new KeyNotFoundException("UoM not found");

            var now = DateTime.UtcNow;

            var cart = (await _repo.GetByIdAsync(user.StoreCustomerID))?.ToList() ?? new List<StoreCart>();

            var productexist = cart.FirstOrDefault(c => c.ProductID == product.ProductID);

            StoreCartSummary? cartSummary = null;

            await _unitOfWork.ExecuteInTransactionAsync(async () =>
            {
                if (productexist == null)
                {
                    var newProduct = new StoreCart
                    {
                        ProductID = product.ProductID,
                        ProductCode = product.ProductCode,
                        ProductName = product.ProductName,
                        UomID = uom.UomID,
                        UomCode = uom.UomCode,
                        UomName = uom.UomName,
                        Qty = dto.Quantity,
                        PricePerUom = dto.PricePerUom,
                        TotalPriceItem = dto.Quantity * dto.PricePerUom,
                        CreatedAt = now,
                        Status = AppEnum.StoreStatusOrder.Active.ToString(),
                        UpdatedAt = now,
                        StoreCustomerID = user.StoreCustomerID
                    };
                    _repo.AddItemCart(newProduct);
                    cart.Add(newProduct);
                }
                else
                {
                    productexist.Qty += dto.Quantity;
                    productexist.PricePerUom = dto.PricePerUom;
                    productexist.TotalPriceItem = productexist.Qty * dto.PricePerUom;
                    productexist.UpdatedAt = now;
                    _repo.UpdateItemCart(productexist);
                }

                var existingSummary = await _repo.GetCartSummaryAsync(user.StoreCustomerID);
                if (existingSummary == null)
                {
                    var newSummary = new StoreCartSummary
                    {
                        StoreCustomerID = user.StoreCustomerID,
                        TotalDiscount = 0,
                        TotalPrice = cart.Sum(c => c.TotalPriceItem),
                        FinalPrice = cart.Sum(c => c.TotalPriceItem) - 0,
                        UpdatedAt = now,
                        Status = AppEnum.StoreStatusOrder.Active.ToString()
                    };
                    _repo.AddCartSummary(newSummary);
                }
                else
                {
                    existingSummary.TotalPrice = cart.Sum(c => c.TotalPriceItem);
                    existingSummary.FinalPrice = existingSummary.TotalPrice - existingSummary.TotalDiscount;
                    existingSummary.UpdatedAt = now;
                    _repo.UpdateCartSummary(existingSummary);
                }

                await _unitOfWork.SaveChangesAsync();

                cartSummary = await _repo.GetCartSummaryAsync(user.StoreCustomerID);
            });

            return new StoreCartSummaryDto
            {
                CartItem = cart.Select(MapToDto).ToList(),
                TotalPrice = cartSummary?.TotalPrice,
                FinalPrice = cartSummary?.FinalPrice,
                TotalDiscount = cartSummary?.TotalDiscount,
            };
        }

        public async Task DeleteItemCartAsync(DeleteItemStoreCartDto dto)
        {
            Guid.TryParse(dto.StoreCustomerAccountID, out var userId);
            var user = await _userRepo.GetStoreCustomerAccountByGuidAsync(userId);
            if (user == null) throw new KeyNotFoundException("User not found");

            var product = await _productRepo.GetByCodeAsync(dto.ProductCode.Trim());
            if (product == null) throw new KeyNotFoundException("Product not found");

            var cart = (await _repo.GetByIdAsync(user.StoreCustomerID))?.ToList();
            if (cart == null || !cart.Any()) throw new KeyNotFoundException("Cart not found");

            var productexist = cart.FirstOrDefault(c => c.ProductID == product.ProductID);
            if (productexist == null) throw new KeyNotFoundException("Product not found in cart");

            var now = DateTime.UtcNow;

            await _unitOfWork.ExecuteInTransactionAsync(async () =>
            {
                _repo.Delete(productexist);
                cart.Remove(productexist);

                var cartSummary = await _repo.GetCartSummaryAsync(user.StoreCustomerID);
                if (cartSummary != null)
                {
                    cartSummary.TotalPrice = cart.Sum(c => c.TotalPriceItem);
                    cartSummary.FinalPrice = cartSummary.TotalPrice - cartSummary.TotalDiscount;
                    cartSummary.UpdatedAt = now;
                    _repo.UpdateCartSummary(cartSummary);
                }

                await _unitOfWork.SaveChangesAsync();
            });
        }

        private static StoreCartDto MapToDto(StoreCart c)
        {
            return new StoreCartDto
            {
                ProductCode = c.ProductCode,
                ProductName = c.ProductName,
                UomCode = c.UomCode,
                UomName = c.UomName,
                Quantity = c.Qty,
                PricePerUom = c.PricePerUom,
                TotalPriceItem = c.TotalPriceItem,
                ProductImageUrl = c.Product.ProductImages.FirstOrDefault(pi => pi.isPrimary)?.ImageUrl
            };
        }
        #endregion
    }
}

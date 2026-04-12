using JC.Server.Modules.StoreCarts;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Cors;
using Microsoft.AspNetCore.Mvc;
using System.Linq;

namespace JC.Server.Controllers.Store.Cart
{
    [ApiController]
    [Route("api/store/[controller]")]
    [EnableCors("AllowPublic")]  // Use public CORS policy for customer apps
    public class CartController : ControllerBase
    {
        private readonly IStoreCartService _service;

        public CartController(IStoreCartService service)
        {
            _service = service;
        }

        // GET: api/store/cart/{StoreCustomerID}
        [HttpGet("{StoreCustomerID}")]
        public async Task<IActionResult> GetCartItemById(string StoreCustomerID)
        {
            try
            {
                var cart = await _service.GetCartItemByIdAsync(StoreCustomerID);
                return Ok(cart);
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { message = ex.Message });
            }
        }

        // GET: api/store/cart/{StoreCustomerID}/add-item
        [HttpGet("{StoreCustomerID}/add-item")]
        public async Task<IActionResult> AddUpdateItem([FromQuery] AddItemStoreCartDto dto)
        {
            var cart = await _service.AddUpdateItemAsync(dto);
            if (cart == null) return NotFound();
            return Ok(cart);
        }

        [HttpDelete("delete-item")]
        public async Task<IActionResult> DeleteItem([FromQuery] DeleteItemStoreCartDto dto)
        {
            try
            {
                await _service.DeleteItemCartAsync(dto);
                return NoContent();
            }
            catch (KeyNotFoundException)
            {
                return NotFound();
            }
        }
    }
}

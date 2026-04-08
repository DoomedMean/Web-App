using JC.Server.Modules.Sales.CustomerOrders;
using JC.Server.Modules.Users;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Cors;
using Microsoft.AspNetCore.Mvc;

namespace JC.Server.Controllers.Store.CustomerOrder
{
    [ApiController]
    [Route("api/store/[controller]")]
    [EnableCors("AllowPublic")]  // Use public CORS policy for customer apps
    public class CustomerOrderController : ControllerBase
    {
        private readonly ICustomerOrderService _service;

        public CustomerOrderController(ICustomerOrderService service)
        {
            _service = service;
        }

        #region
        // GET: api/store/CustomerOrder
        [HttpGet]
        public async Task<IActionResult> GetAllOrders()
        {
            try
            {
                var orders = await _service.GetAllOrdersAsync();
                return Ok(orders);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "An error occurred while fetching orders", error = ex.Message });
            }
        }

        // GET: api/store/CustomerOrder/{id}
        [HttpGet("{id:int}")]
        public async Task<IActionResult> GetOrderById(int id)
        {
            var order = await _service.GetOrderByIdAsync(id);
            if (order == null) return NotFound();
            return Ok(order);
        }

        // POST: api/store/CustomerOrder/admin-create
        [HttpPost("admin-create")]
        public async Task<IActionResult> AdminCreateOrder([FromBody] CreateAdminOrderDto dto)
        {
            try
            {
                var result = await _service.CreateAdminOrderAsync(dto);
                return Ok(result);
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { message = ex.Message });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "An error occurred while creating order", error = ex.Message });
            }
        }

        // POST: api/store/CustomerOrder/create-order
        [HttpPost("create-order")]
        public async Task<IActionResult> CreateOrder([FromBody] CreateCustomerOrderDto dto)
        {
            try
            {
                await _service.CreateAsync(dto);
                return Ok(new { message = "Order created successfully" });
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "An error occurred while creating account", error = ex.Message });
            }
        }

        // GET: api/store/CustomerOrder/all-order
        [HttpGet("{id}/history-order")]
        public async Task<IActionResult> GetAllOrders(string id)
        {
            try
            {
                var orders = await _service.GetAllOrderByIdAsync(id);
                return Ok(orders);
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "An error occurred while creating account", error = ex.Message });
            }
        }

        // PUT: api/store/CustomerOrder/update-order
        [HttpPut("update-order")]
        public async Task<IActionResult> UpdateOrderStatus(string StoreCustomerID, string TransactionNo, string Status)
        {
            try
            {
                await _service.UpdateOrderAsync(StoreCustomerID, TransactionNo, Status);
                return NoContent();
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "An error occurred while creating account", error = ex.Message });
            }
        }
        #endregion

        #region Comment

        //// GET: api/store/User/{id}
        //[HttpGet("{id}")]
        //public async Task<IActionResult> GetStoreCustomerAccountById(string id)
        //{
        //    var user = await _service.GetStoreCustomerAccountByIdAsync(id);
        //    if (user == null) return NotFound();
        //    return Ok(user);
        //}

        //// DELETE: api/store/User/address-delete
        //[HttpDelete("address-delete")]
        //public async Task<IActionResult> RemoveStoreCustomerAddress([FromBody] StoreCustomerAddressDto dto)
        //{
        //    try
        //    {
        //        var result = await _service.UpdateStoreCustomerAddressAsync(dto, "DELETE");
        //        return Ok(result);
        //    }
        //    catch (KeyNotFoundException)
        //    {
        //        return NotFound();
        //    }
        //}

        //// POST: api/store/User/address-add
        //[HttpPost("address-add")]
        //public async Task<IActionResult> AddStoreCustomerAddress([FromBody] StoreCustomerAddressDto dto)
        //{
        //    try
        //    {
        //        var result = await _service.UpdateStoreCustomerAddressAsync(dto, "ADD");
        //        return Ok(result);
        //    }
        //    catch (KeyNotFoundException)
        //    {
        //        return NotFound();
        //    }
        //}

        //[HttpPut("{id}")]
        //public async Task<IActionResult> Update(int id, UpdateUserDto dto)
        //{
        //    try
        //    {
        //        await _service.UpdateAsync(id, dto);
        //        return NoContent();
        //    }
        //    catch (KeyNotFoundException)
        //    {
        //        return NotFound();
        //    }
        //    catch (InvalidOperationException ex)
        //    {
        //        return Conflict(new { message = ex.Message });
        //    }
        //}

        //[HttpDelete("{id}")]
        //public async Task<IActionResult> Delete(int id)
        //{
        //    try
        //    {
        //        await _service.DeleteAsync(id);
        //        return NoContent();
        //    }
        //    catch (KeyNotFoundException)
        //    {
        //        return NotFound();
        //    }
        //}

        //// POST: api/User/change-password
        //[HttpPost("change-password")]
        //public async Task<IActionResult> ChangePassword([FromBody] ChangePasswordDto dto)
        //{
        //    try
        //    {
        //        // Get user ID from JWT token
        //        var userIdClaim = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value 
        //            ?? User.FindFirst("sub")?.Value;

        //        if (!int.TryParse(userIdClaim, out var userId))
        //        {
        //            return Unauthorized(new { message = "Invalid user token" });
        //        }

        //        await _service.ChangePasswordAsync(userId, dto);
        //        return Ok(new { message = "Password changed successfully" });
        //    }
        //    catch (InvalidOperationException ex)
        //    {
        //        return BadRequest(new { message = ex.Message });
        //    }
        //    catch (KeyNotFoundException)
        //    {
        //        return NotFound(new { message = "User not found" });
        //    }
        //}

        //// POST: api/User/reset-password (Admin only)
        //[HttpPost("reset-password")]
        //[Authorize(Roles = "Admin")] // Only admin can reset passwords
        //public async Task<IActionResult> ResetPassword([FromBody] ResetPasswordDto dto)
        //{
        //    try
        //    {
        //        await _service.ResetPasswordAsync(dto);
        //        return Ok(new { message = "Password reset successfully" });
        //    }
        //    catch (InvalidOperationException ex)
        //    {
        //        return BadRequest(new { message = ex.Message });
        //    }
        //    catch (KeyNotFoundException)
        //    {
        //        return NotFound(new { message = "User not found" });
        //    }
        //}
        #endregion
    }
}

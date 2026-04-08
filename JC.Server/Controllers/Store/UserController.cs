using JC.Server.Modules.Users;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Cors;
using Microsoft.AspNetCore.Mvc;
using System.Linq;

namespace JC.Server.Controllers.Store.User
{
    [ApiController]
    [Route("api/store/[controller]")]
    [EnableCors("AllowPublic")]  // Use public CORS policy for customer apps
    public class UserController : ControllerBase
    {
        private readonly IUserService _service;

        public UserController(IUserService service)
        {
            _service = service;
        }

        // POST: api/store/User/register
        [HttpPost("register")]
        public async Task<IActionResult> RegisterAccount([FromForm] StoreUserCreateDto dto)
        {
            try
            {
                await _service.CreateAccountAsync(dto);
                return Ok(new { message = "Account created successfully" });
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

        // GET: api/store/User
        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var customers = await _service.GetAllStoreCustomerAccountsAsync();
            return Ok(customers);
        }

        // GET: api/store/User/{id}
        [HttpGet("{id}")]
        public async Task<IActionResult> GetStoreCustomerAccountById(string id)
        {
            var user = await _service.GetStoreCustomerAccountByIdAsync(id);
            if (user == null) return NotFound();
            return Ok(user);
        }

        // DELETE: api/store/User/address-delete
        [HttpDelete("address-delete")]
        public async Task<IActionResult> RemoveStoreCustomerAddress([FromBody] StoreCustomerAddressDto dto)
        {
            try
            {
                var result = await _service.UpdateStoreCustomerAddressAsync(dto, "DELETE");
                return Ok(result);
            }
            catch (KeyNotFoundException)
            {
                return NotFound();
            }
        }

        // POST: api/store/User/address-add
        [HttpPost("address-add")]
        public async Task<IActionResult> AddStoreCustomerAddress([FromBody] StoreCustomerAddressDto dto)
        {
            try
            {
                var result = await _service.UpdateStoreCustomerAddressAsync(dto, "ADD");
                return Ok(result);
            }
            catch (KeyNotFoundException)
            {
                return NotFound();
            }
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, UpdateUserDto dto)
        {
            try
            {
                await _service.UpdateAsync(id, dto);
                return NoContent();
            }
            catch (KeyNotFoundException)
            {
                return NotFound();
            }
            catch (InvalidOperationException ex)
            {
                return Conflict(new { message = ex.Message });
            }
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            try
            {
                await _service.DeleteAsync(id);
                return NoContent();
            }
            catch (KeyNotFoundException)
            {
                return NotFound();
            }
        }

        // POST: api/User/change-password
        [HttpPost("change-password")]
        public async Task<IActionResult> ChangePassword([FromBody] ChangePasswordDto dto)
        {
            try
            {
                // Get user ID from JWT token
                var userIdClaim = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value 
                    ?? User.FindFirst("sub")?.Value;
                
                if (!int.TryParse(userIdClaim, out var userId))
                {
                    return Unauthorized(new { message = "Invalid user token" });
                }

                await _service.ChangePasswordAsync(userId, dto);
                return Ok(new { message = "Password changed successfully" });
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
            catch (KeyNotFoundException)
            {
                return NotFound(new { message = "User not found" });
            }
        }

        // POST: api/User/reset-password (Admin only)
        [HttpPost("reset-password")]
        [Authorize(Roles = "Admin")] // Only admin can reset passwords
        public async Task<IActionResult> ResetPassword([FromBody] ResetPasswordDto dto)
        {
            try
            {
                await _service.ResetPasswordAsync(dto);
                return Ok(new { message = "Password reset successfully" });
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
            catch (KeyNotFoundException)
            {
                return NotFound(new { message = "User not found" });
            }
        }
    }
}

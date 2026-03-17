using JC.Server.Attributes;
using JC.Server.Modules.Master.Customers;
using JC.Server.Shared.Classes;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace JC.Server.Controllers.Admin.Master
{
    [ApiController]
    [Route("api/master/[controller]")]
    [Authorize]
    public class CustomerController : ControllerBase
    {
        private readonly ICustomerService _service;

        public CustomerController(ICustomerService service)
        {
            _service = service;
        }

        // GET: api/Customer
        [HttpGet]
        [RequirePermission(AppEnum.Module.MasterData, AppEnum.Permission.View)]
        public async Task<IActionResult> GetAll([FromQuery] bool isMasterPage = false)
        {
            var customers = await _service.GetAllAsync(isMasterPage);
            return Ok(customers);
        }

        // GET: api/Customer/5
        [HttpGet("{id}")]
        [RequirePermission(AppEnum.Module.MasterData, AppEnum.Permission.View)]
        public async Task<IActionResult> GetById(int id)
        {
            var customer = await _service.GetByIdAsync(id);
            
            if (customer == null)
                return NotFound();
            
            return Ok(customer);
        }

        // POST: api/Customer
        [HttpPost]
        [RequirePermission(AppEnum.Module.MasterData, AppEnum.Permission.Add)]
        public async Task<IActionResult> Create([FromBody] CreateCustomerDto dto)
        {
            var created = await _service.CreateAsync(dto);
            return CreatedAtAction(nameof(GetAll), new { }, created);
        }

        // PUT: api/Customer/5
        [HttpPut("{id}")]
        [RequirePermission(AppEnum.Module.MasterData, AppEnum.Permission.Update)]
        public async Task<IActionResult> Update(int id, [FromBody] UpdateCustomerDto dto)
        {
            await _service.UpdateAsync(id, dto);

            return NoContent();
        }

        // DELETE: api/Customer/5
        [HttpDelete("{id}")]
        [RequirePermission(AppEnum.Module.MasterData, AppEnum.Permission.Update)]
        public async Task<IActionResult> Delete(int id)
        {
            await _service.DeleteAsync(id);

            return NoContent();
        }

        [HttpPatch("{id}/status")]
        [RequirePermission(AppEnum.Module.MasterData, AppEnum.Permission.Update)]
        public async Task<IActionResult> ToggleStatus(int id)
        {
            await _service.ToggleStatusAsync(id);
            return NoContent();
        }
    }
}

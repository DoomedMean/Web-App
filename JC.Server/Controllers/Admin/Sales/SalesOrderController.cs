using JC.Server.Attributes;
using JC.Server.Modules.Sales.SalesOrders;
using JC.Server.Shared.Classes;
using JC.Server.Shared.DTOs;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace JC.Server.Controllers.Admin.Sales
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class SalesOrderController : ControllerBase
    {
        private readonly ISalesOrderService _service;

        public SalesOrderController(ISalesOrderService service)
        {
            _service = service;
        }

        // GET: api/SalesOrder/all-list
        [HttpGet("all-list")]
        [RequirePermission(AppEnum.Module.SalesOrder, AppEnum.Permission.View)]
        public async Task<IActionResult> GetAll()
        {
            var result = await _service.GetAllAsync();
            return Ok(result);
        }

        [HttpGet]
        [RequirePermission(AppEnum.Module.SalesOrder, AppEnum.Permission.View)]
        public async Task<IActionResult> GetByPage([FromQuery] SalesOrderFilterRequest request)
        {
            var result = await _service.GetByPageAsync(request);
            return Ok(result);
        }

        // GET: api/SalesOrder/{id}
        [HttpGet("{id}")]
        [RequirePermission(AppEnum.Module.SalesOrder, AppEnum.Permission.View)]
        public async Task<IActionResult> GetById(int id)
        {
            var result = await _service.GetByIdAsync(id);
            if (result == null) 
                return NotFound();
            
            return Ok(result);
        }

        // POST: api/SalesOrder
        [HttpPost]
        [RequirePermission(AppEnum.Module.SalesOrder, AppEnum.Permission.Add)]
        public async Task<IActionResult> Create([FromBody] CreateSalesOrderDto dto)
        {
            var created = await _service.CreateAsync(dto);
            return CreatedAtAction(nameof(GetById), new { id = created.SalesOrderID }, created);
        }

        // DELETE: api/SalesOrder/{id}/void
        [HttpPost("{id}/void")]
        [RequirePermission(AppEnum.Module.SalesOrder, AppEnum.Permission.Update)]
        public async Task<IActionResult> Void(int id, [FromBody] VoidRequest dto)
        {
            await _service.VoidAsync(id, dto);
            return NoContent();
        }

        // GET: api/SalesOrder/available-sos
        [HttpGet("available-sos")]
        [RequirePermission(AppEnum.Module.SalesOrder, AppEnum.Permission.View)]
        public async Task<IActionResult> GetAvailableSOs()
        {
            var result = await _service.GetAvailableSOsAsync();
            return Ok(result);
        }
    }
}

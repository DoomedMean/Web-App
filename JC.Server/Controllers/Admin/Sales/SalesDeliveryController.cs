using JC.Server.Attributes;
using JC.Server.Modules.Sales.SalesDelivered;
using JC.Server.Shared.Classes;
using JC.Server.Shared.DTOs;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace JC.Server.Controllers.Admin.Sales
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class SalesDeliveryController : ControllerBase
    {
        private readonly ISalesDeliveryService _service;

        public SalesDeliveryController(ISalesDeliveryService service)
        {
            _service = service;
        }

        // GET: api/SalesDelivery/all-list
        [HttpGet("all-list")]
        [RequirePermission(AppEnum.Module.SalesDelivery, AppEnum.Permission.View)]
        public async Task<IActionResult> GetAll()
        {
            var result = await _service.GetAllAsync();
            return Ok(result);
        }

        [HttpGet]
        [RequirePermission(AppEnum.Module.SalesDelivery, AppEnum.Permission.View)]
        public async Task<IActionResult> GetByPage([FromQuery] SalesDeliveryFilterRequest request)
        {
            var result = await _service.GetByPageAsync(request);
            return Ok(result);
        }

        // GET: api/SalesDelivery/{id}
        [HttpGet("{id}")]
        [RequirePermission(AppEnum.Module.SalesDelivery, AppEnum.Permission.View)]
        public async Task<IActionResult> GetById(int id)
        {
            var result = await _service.GetByIdAsync(id);
            if (result == null) 
                return NotFound();
            
            return Ok(result);
        }

        // POST: api/SalesDelivery
        [HttpPost]
        [RequirePermission(AppEnum.Module.SalesDelivery, AppEnum.Permission.Add)]
        public async Task<IActionResult> Create([FromBody] CreateSalesDeliveryDto dto)
        {
            var created = await _service.CreateAsync(dto);
            return CreatedAtAction(nameof(GetById), new { id = created.SalesDeliveryID }, created);
        }

        // POST: api/SalesDelivery/{id}/void
        [HttpPost("{id}/void")]
        [RequirePermission(AppEnum.Module.SalesDelivery, AppEnum.Permission.Update)]
        public async Task<IActionResult> Void(int id, [FromBody] VoidRequest dto)
        {
            await _service.VoidAsync(id, dto);
            return NoContent();
        }

        // GET: api/SalesDelivery/available-sds
        [HttpGet("available-sds")]
        [RequirePermission(AppEnum.Module.SalesDelivery, AppEnum.Permission.View)]
        public async Task<IActionResult> GetAvailableSDs()
        {
            var result = await _service.GetAvailableSDsAsync();
            return Ok(result);
        }
    }
}

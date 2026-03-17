using JC.Server.Attributes;
using JC.Server.Modules.Sales.SalesReturns;
using JC.Server.Shared.Classes;
using JC.Server.Shared.DTOs;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace JC.Server.Controllers.Admin.Sales
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class SalesReturnController : ControllerBase
    {
        private readonly ISalesReturnService _service;

        public SalesReturnController(ISalesReturnService service)
        {
            _service = service;
        }

        // GET: api/SalesReturn/all-list
        [HttpGet("all-list")]
        [RequirePermission(AppEnum.Module.SalesReturn, AppEnum.Permission.View)]
        public async Task<IActionResult> GetAll()
        {
            var result = await _service.GetAllAsync();
            return Ok(result);
        }

        [HttpGet]
        [RequirePermission(AppEnum.Module.SalesReturn, AppEnum.Permission.View)]
        public async Task<IActionResult> GetByPage([FromQuery] SalesReturnFilterRequest request)
        {
            var result = await _service.GetByPageAsync(request);
            return Ok(result);
        }

        // GET: api/SalesReturn/{id}
        [HttpGet("{id}")]
        [RequirePermission(AppEnum.Module.SalesReturn, AppEnum.Permission.View)]
        public async Task<IActionResult> GetById(int id)
        {
            var result = await _service.GetByIdAsync(id);
            if (result == null) 
                return NotFound();
            
            return Ok(result);
        }

        // POST: api/SalesReturn
        [HttpPost]
        [RequirePermission(AppEnum.Module.SalesReturn, AppEnum.Permission.Add)]
        public async Task<IActionResult> Create([FromBody] CreateSalesReturnDto dto)
        {
            var created = await _service.CreateAsync(dto);
            return CreatedAtAction(nameof(GetById), new { id = created.SalesReturnID }, created);
        }

        // POST: api/SalesReturn/{id}/void
        [HttpPost("{id}/void")]
        [RequirePermission(AppEnum.Module.SalesReturn, AppEnum.Permission.Update)]
        public async Task<IActionResult> Void(int id, [FromBody] VoidRequest dto)
        {
            await _service.VoidAsync(id, dto);
            return NoContent();
        }
    }
}

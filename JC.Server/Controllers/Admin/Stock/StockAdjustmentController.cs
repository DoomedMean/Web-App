using JC.Server.Attributes;
using JC.Server.Modules.Stock.StockAdjustments;
using JC.Server.Shared.Classes;
using JC.Server.Shared.DTOs;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace JC.Server.Controllers.Admin.Stock
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class StockAdjustmentController : ControllerBase
    {
        private readonly IStockAdjustmentService _service;

        public StockAdjustmentController(IStockAdjustmentService service)
        {
            _service = service;
        }

        // GET: api/StockAdjustment/all-list
        [HttpGet("all-list")]
        [RequirePermission(AppEnum.Module.StockAdjustment, AppEnum.Permission.View)]
        public async Task<IActionResult> GetAll()
        {
            var result = await _service.GetAllAsync();
            return Ok(result);
        }

        // GET: api/StockAdjustment
        [HttpGet]
        [RequirePermission(AppEnum.Module.StockAdjustment, AppEnum.Permission.View)]
        public async Task<IActionResult> GetByPage([FromQuery] StockAdjustmentFilterRequest request)
        {
            var result = await _service.GetByPageAsync(request);
            return Ok(result);
        }

        // GET: api/StockAdjustment/{id}
        [HttpGet("{id}")]
        [RequirePermission(AppEnum.Module.StockAdjustment, AppEnum.Permission.View)]
        public async Task<IActionResult> GetById(int id)
        {
            var result = await _service.GetByIdAsync(id);
            if (result == null)
                return NotFound();

            return Ok(result);
        }

        // POST: api/StockAdjustment
        [HttpPost]
        [RequirePermission(AppEnum.Module.StockAdjustment, AppEnum.Permission.Add)]
        public async Task<IActionResult> Create([FromBody] CreateStockAdjustmentDto dto)
        {
            var created = await _service.CreateAsync(dto);
            return CreatedAtAction(nameof(GetById), new { id = created.StockAdjustmentID }, created);
        }

        // POST: api/StockAdjustment/{id}/void
        [HttpPost("{id}/void")]
        [RequirePermission(AppEnum.Module.StockAdjustment, AppEnum.Permission.Update)]
        public async Task<IActionResult> Void(int id, [FromBody] VoidRequest dto)
        {
            await _service.VoidAsync(id, dto);
            return NoContent();
        }
    }
}

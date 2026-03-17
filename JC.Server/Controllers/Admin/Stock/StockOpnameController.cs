using JC.Server.Attributes;
using JC.Server.Modules.Stock.Opnames;
using JC.Server.Modules.Stock.StockAdjustments;
using JC.Server.Modules.Stock.StockOpnames;
using JC.Server.Shared.Classes;
using JC.Server.Shared.DTOs;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace JC.Server.Controllers.Admin.Stock
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class StockOpnameController : ControllerBase
    {
        private readonly IStockOpnameService _service;

        public StockOpnameController(IStockOpnameService service)
        {
            _service = service;
        }

        // GET: api/StockOpname/all-list
        [HttpGet("all-list")]
        [RequirePermission(AppEnum.Module.StockOpname, AppEnum.Permission.View)]
        public async Task<IActionResult> GetAll()
        {
            var result = await _service.GetAllAsync();
            return Ok(result);
        }

        // GET: api/StockOpname
        [HttpGet]
        [RequirePermission(AppEnum.Module.StockOpname, AppEnum.Permission.View)]
        public async Task<IActionResult> GetByPage([FromQuery] StockOpnameFilterRequest request)
        {
            var result = await _service.GetByPageAsync(request);
            return Ok(result);
        }

        // GET: api/StockOpname/{id}
        [HttpGet("{id}")]
        [RequirePermission(AppEnum.Module.StockOpname, AppEnum.Permission.View)]
        public async Task<IActionResult> GetById(int id)
        {
            var result = await _service.GetByIdAsync(id);
            if (result == null)
                return NotFound();

            return Ok(result);
        }

        // POST: api/StockOpname
        [HttpPost]
        [RequirePermission(AppEnum.Module.StockOpname, AppEnum.Permission.Add)]
        public async Task<IActionResult> Create([FromBody] CreateStockOpnameDto dto)
        {
            var created = await _service.CreateAsync(dto);
            return CreatedAtAction(nameof(GetById), new { id = created.StockOpnameID }, created);
        }

        // POST: api/StockOpname/{id}/void
        [HttpPost("{id}/void")]
        [RequirePermission(AppEnum.Module.StockOpname, AppEnum.Permission.Update)]
        public async Task<IActionResult> Void(int id, [FromBody] VoidRequest dto)
        {
            await _service.VoidAsync(id, dto);
            return NoContent();
        }
    }
}

using JC.Server.Attributes;
using JC.Server.Modules.Stock.StockPlacements;
using JC.Server.Shared.Classes;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace JC.Server.Controllers.Admin.Stock
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class StockPlacementController : ControllerBase
    {
        private readonly IStockPlacementService _service;

        public StockPlacementController(IStockPlacementService service)
        {
            _service = service;
        }

        // GET: api/StockPlacement/all-list
        [HttpGet("all-list")]
        [RequirePermission(AppEnum.Module.StockPlacement, AppEnum.Permission.View)]
        public async Task<IActionResult> GetAll()
        {
            var result = await _service.GetAllAsync();
            return Ok(result);
        }

        // GET: api/StockPlacement
        [HttpGet]
        [RequirePermission(AppEnum.Module.StockPlacement, AppEnum.Permission.View)]
        public async Task<IActionResult> GetByPage([FromQuery] StockPlacementFilterRequest request)
        {
            var result = await _service.GetByPageAsync(request);
            return Ok(result);
        }

        // GET: api/StockPlacement/stock-info
        [HttpGet("stock-info")]
        [RequirePermission(AppEnum.Module.StockPlacement, AppEnum.Permission.View)]
        public async Task<IActionResult> GetStockInfo([FromQuery] int locationID, [FromQuery] int productID, [FromQuery] int? binID = null)
        {
            var result = await _service.GetStockInfoAsync(locationID, productID, binID);
            return Ok(result);
        }

        // POST: api/StockPlacement
        [HttpPost]
        [RequirePermission(AppEnum.Module.StockPlacement, AppEnum.Permission.Add)]
        public async Task<IActionResult> Create([FromBody] CreateStockPlacementDto dto)
        {
            var result = await _service.CreateAsync(dto);
            if (!result.Success)
            {
                return BadRequest(result);
            }
            return Ok(result);
        }

        // PUT: api/StockPlacement
        [HttpPut]
        [RequirePermission(AppEnum.Module.StockPlacement, AppEnum.Permission.Update)]
        public async Task<IActionResult> Update([FromBody] UpdateStockPlacementDto dto)
        {
            var result = await _service.UpdateAsync(dto);
            if (!result.Success)
            {
                return BadRequest(result);
            }
            return Ok(result);
        }
    }
}

using JC.Server.Attributes;
using JC.Server.Modules.Stock.StockPlacements;
using JC.Server.Shared.Classes;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace JC.Server.Controllers.Stock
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
    }
}

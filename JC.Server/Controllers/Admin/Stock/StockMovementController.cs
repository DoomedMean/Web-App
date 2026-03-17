using JC.Server.Attributes;
using JC.Server.Modules.Stock.StockMovements;
using JC.Server.Shared.Classes;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace JC.Server.Controllers.Admin.Stock
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class StockMovementController : ControllerBase
    {
        private readonly IStockMovementService _service;

        public StockMovementController(IStockMovementService service)
        {
            _service = service;
        }

        // GET: api/StockMovement/all-list
        [HttpGet("all-list")]
        [RequirePermission(AppEnum.Module.StockMovement, AppEnum.Permission.View)]
        public async Task<IActionResult> GetAll()
        {
            var result = await _service.GetAllAsync();
            return Ok(result);
        }

        // GET: api/StockMovement
        [HttpGet]
        [RequirePermission(AppEnum.Module.StockMovement, AppEnum.Permission.View)]
        public async Task<IActionResult> GetByPage([FromQuery] StockMovementFilterRequest request)
        {
            var result = await _service.GetByPageAsync(request);
            return Ok(result);
        }
    }
}

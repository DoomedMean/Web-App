using JC.Server.Attributes;
using JC.Server.Modules.Stock.StockInformation;
using JC.Server.Shared.Classes;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace JC.Server.Controllers.Admin.Stock
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class StockInformationController : ControllerBase
    {
        private readonly IStockInformationService _service;

        public StockInformationController(IStockInformationService service)
        {
            _service = service;
        }

        // GET: api/StockInformation/all-list
        [HttpGet("all-list")]
        [RequirePermission(AppEnum.Module.StockInformation, AppEnum.Permission.View)]
        public async Task<IActionResult> GetAll()
        {
            var result = await _service.GetAllAsync();
            return Ok(result);
        }

        // GET: api/StockInformation
        [HttpGet]
        [RequirePermission(AppEnum.Module.StockInformation, AppEnum.Permission.View)]
        public async Task<IActionResult> GetByPage([FromQuery] StockInformationFilterRequest request)
        {
            var result = await _service.GetByPageAsync(request);
            return Ok(result);
        }
    }
}

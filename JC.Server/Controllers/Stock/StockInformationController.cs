using JC.Server.Modules.Stock.StockInformation;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace JC.Server.Controllers.Stock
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
        public async Task<IActionResult> GetAll()
        {
            var result = await _service.GetAllAsync();
            return Ok(result);
        }

        // GET: api/StockInformation
        [HttpGet]
        public async Task<IActionResult> GetByPage([FromQuery] StockInformationFilterRequest request)
        {
            var result = await _service.GetByPageAsync(request);
            return Ok(result);
        }
    }
}

using JC.Server.Attributes;
using JC.Server.Modules.Purchase.PurchaseReturns;
using JC.Server.Shared.Classes;
using JC.Server.Shared.DTOs;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace JC.Server.Controllers.Admin.Purchase
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class PurchaseReturnController : ControllerBase
    {
        private readonly IPurchaseReturnService _service;

        public PurchaseReturnController(IPurchaseReturnService service)
        {
            _service = service;
        }

        // GET: api/PurchaseReturn/all-list
        [HttpGet("all-list")]
        [RequirePermission(AppEnum.Module.PurchaseReturn, AppEnum.Permission.View)]
        public async Task<IActionResult> GetAll()
        {
            var result = await _service.GetAllAsync();
            return Ok(result);
        }

        [HttpGet]
        [RequirePermission(AppEnum.Module.PurchaseReturn, AppEnum.Permission.View)]
        public async Task<IActionResult> GetByPage([FromQuery] PurchaseReturnFilterRequest request)
        {
            var result = await _service.GetByPageAsync(request);
            return Ok(result);
        }

        // GET: api/PurchaseReturn/{id}
        [HttpGet("{id}")]
        [RequirePermission(AppEnum.Module.PurchaseReturn, AppEnum.Permission.View)]
        public async Task<IActionResult> GetById(int id)
        {
            var result = await _service.GetByIdAsync(id);
            if (result == null) 
                return NotFound();
            
            return Ok(result);
        }

        // POST: api/PurchaseReturn
        [HttpPost]
        [RequirePermission(AppEnum.Module.PurchaseReturn, AppEnum.Permission.Add)]
        public async Task<IActionResult> Create([FromBody] CreatePurchaseReturnDto dto)
        {
            var created = await _service.CreateAsync(dto);
            return CreatedAtAction(nameof(GetById), new { id = created.PurchaseReturnID }, created);
        }

        // POST: api/PurchaseReturn/{id}/void
        [HttpPost("{id}/void")]
        [RequirePermission(AppEnum.Module.PurchaseReturn, AppEnum.Permission.Update)]
        public async Task<IActionResult> Void(int id, [FromBody] VoidRequest dto)
        {
            await _service.VoidAsync(id, dto);
            return NoContent();
        }
    }
}

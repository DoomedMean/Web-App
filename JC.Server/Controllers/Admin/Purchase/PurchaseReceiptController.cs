using JC.Server.Attributes;
using JC.Server.Modules.Purchase.PurchaseReceipts;
using JC.Server.Shared.Classes;
using JC.Server.Shared.DTOs;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace JC.Server.Controllers.Admin.Purchase
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class PurchaseReceiptController : ControllerBase
    {
        private readonly IPurchaseReceiptService _service;

        public PurchaseReceiptController(IPurchaseReceiptService service)
        {
            _service = service;
        }

        // GET: api/PurchaseReceipt/all-list
        [HttpGet("all-list")]
        [RequirePermission(AppEnum.Module.PurchaseReceipt, AppEnum.Permission.View)]
        public async Task<IActionResult> GetAll()
        {
            var result = await _service.GetAllAsync();
            return Ok(result);
        }

        [HttpGet]
        [RequirePermission(AppEnum.Module.PurchaseReceipt, AppEnum.Permission.View)]
        public async Task<IActionResult> GetByPage([FromQuery] PurchaseReceiptFilterRequest request)
        {
            var result = await _service.GetByPageAsync(request);
            return Ok(result);
        }

        // GET: api/PurchaseReceipt/{id}
        [HttpGet("{id}")]
        [RequirePermission(AppEnum.Module.PurchaseReceipt, AppEnum.Permission.View)]
        public async Task<IActionResult> GetById(int id)
        {
            var result = await _service.GetByIdAsync(id);
            if (result == null) 
                return NotFound();
            
            return Ok(result);
        }

        // POST: api/PurchaseReceipt
        [HttpPost]
        [RequirePermission(AppEnum.Module.PurchaseReceipt, AppEnum.Permission.Add)]
        public async Task<IActionResult> Create([FromBody] CreatePurchaseReceiptDto dto)
        {
            var created = await _service.CreateAsync(dto);
            return CreatedAtAction(nameof(GetById), new { id = created.PurchaseReceiptID }, created);
        }

        // POST: api/PurchaseReceipt/{id}/void
        [HttpPost("{id}/void")]
        [RequirePermission(AppEnum.Module.PurchaseReceipt, AppEnum.Permission.Update)]
        public async Task<IActionResult> Void(int id, [FromBody] VoidRequest dto)
        {
            await _service.VoidAsync(id, dto);
            return NoContent();
        }

        // GET: api/PurchaseReceipt/available-grns
        [HttpGet("available-grns")]
        [RequirePermission(AppEnum.Module.PurchaseReceipt, AppEnum.Permission.View)]
        public async Task<IActionResult> GetAvailablePOs()
        {
            var result = await _service.GetAvailableGRNsAsync();
            return Ok(result);
        }
    }
}

using JC.Server.Modules.PurchaseReceipts;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace JC.Server.Controllers.Purchase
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
        public async Task<IActionResult> GetAll()
        {
            var result = await _service.GetAllAsync();
            return Ok(result);
        }

        [HttpGet]
        public async Task<IActionResult> GetByPage([FromQuery] PurchaseReceiptFilterRequest request)
        {
            var result = await _service.GetByPageAsync(request);
            return Ok(result);
        }

        // GET: api/PurchaseReceipt/{id}
        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var result = await _service.GetByIdAsync(id);
            if (result == null) 
                return NotFound();
            
            return Ok(result);
        }

        // POST: api/PurchaseReceipt
        [HttpPost]
        public async Task<IActionResult> Create([FromBody] CreatePurchaseReceiptDto dto)
        {
            var created = await _service.CreateAsync(dto);
            return CreatedAtAction(nameof(GetById), new { id = created.PurchaseReceiptID }, created);
        }

        // PUT: api/PurchaseReceipt/{id}
        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] UpdatePurchaseReceiptDto dto)
        {
            await _service.UpdateAsync(id, dto);
            return NoContent();
        }

        // DELETE: api/PurchaseReceipt/{id}
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            await _service.DeleteAsync(id);
            return NoContent();
        }

        // GET: api/PurchaseReceipt/available-grns
        [HttpGet("available-grns")]
        public async Task<IActionResult> GetAvailablePOs()
        {
            var result = await _service.GetAvailableGRNsAsync();
            return Ok(result);
        }
    }
}

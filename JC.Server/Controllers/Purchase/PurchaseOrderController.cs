using JC.Server.Modules.PurchaseOrders;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace JC.Server.Controllers.Purchase
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class PurchaseOrderController : ControllerBase
    {
        private readonly IPurchaseOrderService _service;

        public PurchaseOrderController(IPurchaseOrderService service)
        {
            _service = service;
        }

        // GET: api/PurchaseOrder
        [HttpGet("all-list")]
        public async Task<IActionResult> GetAll()
        {
            var purchaseOrders = await _service.GetAllAsync();
            return Ok(purchaseOrders);
        }

        [HttpGet]
        public async Task<IActionResult> GetByPage([FromQuery] PurchaseOrderFilterRequest request)
        {
            var purchaseOrders = await _service.GetByPageAsync(request);
            return Ok(purchaseOrders);
        }

        // GET: api/PurchaseOrder/{id}
        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var purchaseOrder = await _service.GetByIdAsync(id);
            if (purchaseOrder == null) 
                return NotFound();
            
            return Ok(purchaseOrder);
        }

        // POST: api/PurchaseOrder
        [HttpPost]
        public async Task<IActionResult> Create([FromBody] CreatePurchaseOrderDto dto)
        {
            if (dto == null) return BadRequest();

            try
            {
                var created = await _service.CreateAsync(dto);
                return CreatedAtAction(nameof(GetById), new { id = created.PurchaseOrderID }, created);
            }
            catch (InvalidOperationException ex)
            {
                return Conflict(new { message = ex.Message });
            }
        }

        // PUT: api/PurchaseOrder/{id}
        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] UpdatePurchaseOrderDto dto)
        {
            if (dto == null) return BadRequest();

            try
            {
                await _service.UpdateAsync(id, dto);
                return NoContent();
            }
            catch (KeyNotFoundException)
            {
                return NotFound();
            }
            catch (InvalidOperationException ex)
            {
                return Conflict(new { message = ex.Message });
            }
        }

        // DELETE: api/PurchaseOrder/{id}
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            try
            {
                await _service.DeleteAsync(id);
                return NoContent();
            }
            catch (KeyNotFoundException)
            {
                return NotFound();
            }
        }
        [HttpGet("excel-template")]
        public async Task<IActionResult> DownloadItemsTemplate()
        {
            var filePath = Path.Combine(Directory.GetCurrentDirectory(), "Templates", "Items_Template.xlsx");

            if (!System.IO.File.Exists(filePath))
                return NotFound();

            var fileBytes = System.IO.File.ReadAllBytes(filePath);
            return File(fileBytes, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "Items_Template.xlsx");
        }
    }
}

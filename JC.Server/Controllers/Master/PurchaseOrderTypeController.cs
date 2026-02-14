using JC.Server.Modules.PurchaseOrderTypes;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace JC.Server.Controllers.Master
{
    [ApiController]
    [Route("api/master/[controller]")]
    [Authorize]
    public class PurchaseOrderTypeController : ControllerBase
    {
        private readonly IPurchaseOrderTypeService _service;

        public PurchaseOrderTypeController(IPurchaseOrderTypeService service)
        {
            _service = service;
        }

        // GET: api/PurchaseOrderType
        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var types = await _service.GetAllAsync();
            return Ok(types);
        }

        // GET: api/PurchaseOrderType/{id}
        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var type = await _service.GetByIdAsync(id);
            if (type == null)
                return NotFound();

            return Ok(type);
        }

        // POST: api/PurchaseOrderType
        [HttpPost]
        public async Task<IActionResult> Create([FromBody] CreatePurchaseOrderTypeDto dto)
        {
            if (dto == null) return BadRequest();

            try
            {
                var created = await _service.CreateAsync(dto);
                return CreatedAtAction(nameof(GetById), new { id = created.PurchaseOrderTypeID }, created);
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        // PUT: api/PurchaseOrderType/{id}
        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] UpdatePurchaseOrderTypeDto dto)
        {
            if (dto == null) return BadRequest();

            try
            {
                var updated = await _service.UpdateAsync(id, dto);
                return Ok(updated);
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        // DELETE: api/PurchaseOrderType/{id}
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            try
            {
                await _service.DeleteAsync(id);
                return NoContent();
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }
    }
}

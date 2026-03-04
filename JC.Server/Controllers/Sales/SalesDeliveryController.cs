using JC.Server.Modules.SalesDeliveries;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace JC.Server.Controllers.Sales
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class SalesDeliveryController : ControllerBase
    {
        private readonly ISalesDeliveryService _service;

        public SalesDeliveryController(ISalesDeliveryService service)
        {
            _service = service;
        }

        // GET: api/SalesDelivery/all-list
        [HttpGet("all-list")]
        public async Task<IActionResult> GetAll()
        {
            var result = await _service.GetAllAsync();
            return Ok(result);
        }

        [HttpGet]
        public async Task<IActionResult> GetByPage([FromQuery] SalesDeliveryFilterRequest request)
        {
            var result = await _service.GetByPageAsync(request);
            return Ok(result);
        }

        // GET: api/SalesDelivery/{id}
        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var result = await _service.GetByIdAsync(id);
            if (result == null) 
                return NotFound();
            
            return Ok(result);
        }

        // POST: api/SalesDelivery
        [HttpPost]
        public async Task<IActionResult> Create([FromBody] CreateSalesDeliveryDto dto)
        {
            var created = await _service.CreateAsync(dto);
            return CreatedAtAction(nameof(GetById), new { id = created.SalesDeliveryID }, created);
        }

        // PUT: api/SalesDelivery/{id}
        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] UpdateSalesDeliveryDto dto)
        {
            await _service.UpdateAsync(id, dto);
            return NoContent();
        }

        // DELETE: api/SalesDelivery/{id}
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            await _service.DeleteAsync(id);
            return NoContent();
        }

        // GET: api/SalesDelivery/available-sos
        [HttpGet("available-grns")]
        public async Task<IActionResult> GetAvailablePOs()
        {
            var result = await _service.GetAvailableDOsAsync();
            return Ok(result);
        }
    }
}

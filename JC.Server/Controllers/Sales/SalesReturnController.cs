using JC.Server.Modules.SalesReturns;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace JC.Server.Controllers.Sales
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class SalesReturnController : ControllerBase
    {
        private readonly ISalesReturnService _service;

        public SalesReturnController(ISalesReturnService service)
        {
            _service = service;
        }

        // GET: api/SalesReturn/all-list
        [HttpGet("all-list")]
        public async Task<IActionResult> GetAll()
        {
            var result = await _service.GetAllAsync();
            return Ok(result);
        }

        [HttpGet]
        public async Task<IActionResult> GetByPage([FromQuery] SalesReturnFilterRequest request)
        {
            var result = await _service.GetByPageAsync(request);
            return Ok(result);
        }

        // GET: api/SalesReturn/{id}
        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var result = await _service.GetByIdAsync(id);
            if (result == null) 
                return NotFound();
            
            return Ok(result);
        }

        // POST: api/SalesReturn
        [HttpPost]
        public async Task<IActionResult> Create([FromBody] CreateSalesReturnDto dto)
        {
            var created = await _service.CreateAsync(dto);
            return CreatedAtAction(nameof(GetById), new { id = created.SalesReturnID }, created);
        }

        // PUT: api/SalesReturn/{id}
        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] UpdateSalesReturnDto dto)
        {
            await _service.UpdateAsync(id, dto);
            return NoContent();
        }

        // DELETE: api/SalesReturn/{id}
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            await _service.DeleteAsync(id);
            return NoContent();
        }
    }
}

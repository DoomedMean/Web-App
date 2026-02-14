using JC.Server.Modules.Reasons;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace JC.Server.Controllers.Master
{
    [ApiController]
    [Route("api/master/[controller]")]
    [Authorize]
    public class ReasonController : ControllerBase
    {
        private readonly IReasonService _service;

        public ReasonController(IReasonService service)
        {
            _service = service;
        }

        // GET: api/Reason
        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var reasons = await _service.GetAllAsync();
            return Ok(reasons);
        }

        // GET: api/Reason/{id}
        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var reason = await _service.GetByIdAsync(id);
            if (reason == null)
                return NotFound();

            return Ok(reason);
        }

        // POST: api/Reason
        [HttpPost]
        public async Task<IActionResult> Create([FromBody] CreateReasonDto dto)
        {
            if (dto == null) return BadRequest();

            try
            {
                var created = await _service.CreateAsync(dto);
                return CreatedAtAction(nameof(GetById), new { id = created.ReasonID }, created);
            }
            catch (InvalidOperationException ex)
            {
                return Conflict(new { message = ex.Message });
            }
        }

        // PUT: api/Reason/{id}
        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] UpdateReasonDto dto)
        {
            if (dto == null) return BadRequest();

            try
            {
                var updated = await _service.UpdateAsync(id, dto);
                return Ok(updated);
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

        // DELETE: api/Reason/{id}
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
    }
}

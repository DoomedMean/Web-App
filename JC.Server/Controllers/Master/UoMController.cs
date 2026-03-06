using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using JC.Server.Modules.Master.UoMs;

namespace JC.Server.Controllers.Master
{
    [ApiController]
    [Route("api/master/[controller]")]
    [Authorize]
    public class UoMController : ControllerBase
    {
        private readonly IUoMService _service;

        public UoMController(IUoMService service)
        {
            _service = service;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll([FromQuery] bool isMasterPage = false)
        {
            var uoms = await _service.GetAllAsync(isMasterPage);
            return Ok(uoms);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var uom = await _service.GetByIdAsync(id);
            if (uom == null) return NotFound();
            return Ok(uom);
        }

        [HttpPost]
        public async Task<IActionResult> Create([FromBody] CreateUoMDto dto)
        {
            var created = await _service.CreateAsync(dto);
            return CreatedAtAction(nameof(GetById), new { id = created.UomID }, created);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] UpdateUoMDto dto)
        {
            await _service.UpdateAsync(id, dto);
            return NoContent();
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            await _service.DeleteAsync(id);
            return NoContent();
        }

        [HttpPatch("{id}/status")]
        public async Task<IActionResult> ToggleStatus(int id)
        {
            await _service.ToggleStatusAsync(id);
            return NoContent();
        }
    }
}

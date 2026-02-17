using JC.Server.Modules.ItemConditions;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace JC.Server.Controllers.Master
{
    [ApiController]
    [Route("api/master/[controller]")]
    [Authorize]
    public class ItemConditionController : ControllerBase
    {
        private readonly IItemConditionService _service;

        public ItemConditionController(IItemConditionService service)
        {
            _service = service;
        }

        // GET: api/ItemCondition
        [HttpGet]
        public async Task<IActionResult> GetAll([FromQuery] bool isMasterPage = false)
        {
            var conditions = await _service.GetAllAsync(isMasterPage);
            return Ok(conditions);
        }

        // GET: api/ItemCondition/{id}
        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var condition = await _service.GetByIdAsync(id);
            if (condition == null)
                return NotFound();

            return Ok(condition);
        }

        // POST: api/ItemCondition
        [HttpPost]
        public async Task<IActionResult> Create([FromBody] CreateItemConditionDto dto)
        {
            var created = await _service.CreateAsync(dto);
            return CreatedAtAction(nameof(GetById), new { id = created.ItemConditionID }, created);
        }

        // PUT: api/ItemCondition/{id}
        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] UpdateItemConditionDto dto)
        {
            await _service.UpdateAsync(id, dto);
            return NoContent();
        }

        // DELETE: api/ItemCondition/{id}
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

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
        public async Task<IActionResult> GetAll()
        {
            var conditions = await _service.GetAllAsync();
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
            if (dto == null) return BadRequest();

            try
            {
                var created = await _service.CreateAsync(dto);
                return CreatedAtAction(nameof(GetById), new { id = created.ItemConditionID }, created);
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        // PUT: api/ItemCondition/{id}
        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] UpdateItemConditionDto dto)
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

        // DELETE: api/ItemCondition/{id}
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

using JC.Server.Attributes;
using JC.Server.Modules.Master.Reasons;
using JC.Server.Shared.Classes;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace JC.Server.Controllers.Admin.Master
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
        [RequirePermission(AppEnum.Module.MasterData, AppEnum.Permission.View)]
        public async Task<IActionResult> GetAll([FromQuery] bool isMasterPage = false)
        {
            var reasons = await _service.GetAllAsync(isMasterPage);
            return Ok(reasons);
        }

        // GET: api/Reason/{id}
        [HttpGet("{id}")]
        [RequirePermission(AppEnum.Module.MasterData, AppEnum.Permission.View)]
        public async Task<IActionResult> GetById(int id)
        {
            var reason = await _service.GetByIdAsync(id);
            if (reason == null)
                return NotFound();

            return Ok(reason);
        }

        // POST: api/Reason
        [HttpPost]
        [RequirePermission(AppEnum.Module.MasterData, AppEnum.Permission.Add)]
        public async Task<IActionResult> Create([FromBody] CreateReasonDto dto)
        {
            var created = await _service.CreateAsync(dto);
            return CreatedAtAction(nameof(GetById), new { id = created.ReasonID }, created);
        }

        // PUT: api/Reason/{id}
        [HttpPut("{id}")]
        [RequirePermission(AppEnum.Module.MasterData, AppEnum.Permission.Update)]
        public async Task<IActionResult> Update(int id, [FromBody] UpdateReasonDto dto)
        {
            await _service.UpdateAsync(id, dto);
            return NoContent();
        }

        // DELETE: api/Reason/{id}
        [HttpDelete("{id}")]
        [RequirePermission(AppEnum.Module.MasterData, AppEnum.Permission.Update)]
        public async Task<IActionResult> Delete(int id)
        {
            await _service.DeleteAsync(id);
            return NoContent();
        }

        [HttpPatch("{id}/status")]
        [RequirePermission(AppEnum.Module.MasterData, AppEnum.Permission.Update)]
        public async Task<IActionResult> ToggleStatus(int id)
        {
            await _service.ToggleStatusAsync(id);
            return NoContent();
        }
    }
}

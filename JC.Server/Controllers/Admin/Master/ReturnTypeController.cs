using JC.Server.Attributes;
using JC.Server.Modules.Master.ReturnTypes;
using JC.Server.Shared.Classes;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace JC.Server.Controllers.Admin.Master
{
    [ApiController]
    [Route("api/master/[controller]")]
    [Authorize]
    public class ReturnTypeController : ControllerBase
    {
        private readonly IReturnTypeService _service;

        public ReturnTypeController(IReturnTypeService service)
        {
            _service = service;
        }

        // GET: api/ReturnType
        [HttpGet]
        [RequirePermission(AppEnum.Module.MasterData, AppEnum.Permission.View)]
        public async Task<IActionResult> GetAll([FromQuery] bool isMasterPage = false)
        {
            var returnTypes = await _service.GetAllAsync(isMasterPage);
            return Ok(returnTypes);
        }

        // GET: api/ReturnType/5
        [HttpGet("{id}")]
        [RequirePermission(AppEnum.Module.MasterData, AppEnum.Permission.View)]
        public async Task<IActionResult> GetById(int id)
        {
            var returnType = await _service.GetByIdAsync(id);
            
            if (returnType == null)
                return NotFound();
            
            return Ok(returnType);
        }

        // POST: api/ReturnType
        [HttpPost]
        [RequirePermission(AppEnum.Module.MasterData, AppEnum.Permission.Add)]
        public async Task<IActionResult> Create([FromBody] CreateReturnTypeDto dto)
        {
            var created = await _service.CreateAsync(dto);
            return CreatedAtAction(nameof(GetAll), new { }, created);
        }

        // PUT: api/ReturnType/5
        [HttpPut("{id}")]
        [RequirePermission(AppEnum.Module.MasterData, AppEnum.Permission.Update)]
        public async Task<IActionResult> Update(int id, [FromBody] UpdateReturnTypeDto dto)
        {
            await _service.UpdateAsync(id, dto);

            return NoContent();
        }

        // DELETE: api/ReturnType/5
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

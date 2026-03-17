using JC.Server.Attributes;
using JC.Server.Modules.Master.Bins;
using JC.Server.Shared.Classes;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace JC.Server.Controllers.Admin.Master
{
    [ApiController]
    [Route("api/master/[controller]")]
    [Authorize]
    public class BinController : ControllerBase
    {
        private readonly IBinService _service;

        public BinController(IBinService service)
        {
            _service = service;
        }

        // GET: api/Bin
        [HttpGet]
        [RequirePermission(AppEnum.Module.MasterData, AppEnum.Permission.View)]
        public async Task<IActionResult> GetAll([FromQuery] bool isMasterPage = false)
        {
            var bins = await _service.GetAllAsync(isMasterPage);
            return Ok(bins);
        }

        // GET: api/Bin/{id}
        [HttpGet("{id}")]
        [RequirePermission(AppEnum.Module.MasterData, AppEnum.Permission.View)]
        public async Task<IActionResult> GetById(int id)
        {
            var bin = await _service.GetByIdAsync(id);
            if (bin == null)
                return NotFound();

            return Ok(bin);
        }

        // POST: api/Bin
        [HttpPost]
        [RequirePermission(AppEnum.Module.MasterData, AppEnum.Permission.Add)]
        public async Task<IActionResult> Create([FromBody] CreateBinDto dto)
        {
            var created = await _service.CreateAsync(dto);
            return CreatedAtAction(nameof(GetById), new { id = created.BinID }, created);
        }

        // PUT: api/Bin/{id}
        [HttpPut("{id}")]
        [RequirePermission(AppEnum.Module.MasterData, AppEnum.Permission.Update)]
        public async Task<IActionResult> Update(int id, [FromBody] UpdateBinDto dto)
        {
            await _service.UpdateAsync(id, dto);
            return NoContent();
        }

        // DELETE: api/Bin/{id}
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

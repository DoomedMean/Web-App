using JC.Server.Attributes;
using JC.Server.Modules.Master.Locations;
using JC.Server.Shared.Classes;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace JC.Server.Controllers.Admin.Master
{
    [ApiController]
    [Route("api/master/[controller]")]
    [Authorize]
    public class LocationController : ControllerBase
    {
        private readonly ILocationService _service;

        public LocationController(ILocationService service)
        {
            _service = service;
        }

        // GET: api/Location
        [HttpGet]
        [RequirePermission(AppEnum.Module.MasterData, AppEnum.Permission.View)]
        public async Task<IActionResult> GetAll([FromQuery] bool isMasterPage = false)
        {
            var locations = await _service.GetAllAsync(isMasterPage);
            return Ok(locations);
        }

        // GET: api/Location/{id}
        [HttpGet("{id}")]
        [RequirePermission(AppEnum.Module.MasterData, AppEnum.Permission.View)]
        public async Task<IActionResult> GetById(int id)
        {
            var location = await _service.GetByIdAsync(id);
            if (location == null)
                return NotFound();

            return Ok(location);
        }

        // POST: api/Location
        [HttpPost]
        [RequirePermission(AppEnum.Module.MasterData, AppEnum.Permission.Add)]
        public async Task<IActionResult> Create([FromBody] CreateLocationDto dto)
        {
            var created = await _service.CreateAsync(dto);
            return CreatedAtAction(nameof(GetById), new { id = created.LocationID }, created);
        }

        // PUT: api/Location/{id}
        [HttpPut("{id}")]
        [RequirePermission(AppEnum.Module.MasterData, AppEnum.Permission.Update)]
        public async Task<IActionResult> Update(int id, [FromBody] UpdateLocationDto dto)
        {
            await _service.UpdateAsync(id, dto);
            return NoContent();
        }

        // DELETE: api/Location/{id}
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

using JC.Server.Attributes;
using JC.Server.Modules.Master.Roles;
using JC.Server.Shared.Classes;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace JC.Server.Controllers.Admin.User
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class RoleController : ControllerBase
    {
        private readonly IRoleService _service;

        public RoleController(IRoleService service)
        {
            _service = service;
        }

        // GET: api/Role
        [HttpGet]
        [RequirePermission(AppEnum.Module.UserManagement, AppEnum.Permission.View)]
        public async Task<IActionResult> GetAll([FromQuery] bool isMasterPage = false)
        {
            var roles = await _service.GetAllAsync(isMasterPage);

            return Ok(roles);
        }

        // GET: api/Role/5
        [HttpGet("{id}")]
        [RequirePermission(AppEnum.Module.UserManagement, AppEnum.Permission.View)]
        public async Task<IActionResult> GetById(int id)
        {
            var role = await _service.GetByIdAsync(id);

            if (role == null)
                return NotFound();

            return Ok(role);
        }

        // POST: api/Role
        [HttpPost]
        [RequirePermission(AppEnum.Module.UserManagement, AppEnum.Permission.Add)]
        public async Task<IActionResult> Create([FromBody] CreateRoleDto dto)
        {
            var created = await _service.CreateAsync(dto);

            // Return 201 Created with the created role
            return CreatedAtAction(nameof(GetAll), new { }, created);
        }

        // PUT: api/Role/5
        [HttpPut("{id}")]
        [RequirePermission(AppEnum.Module.UserManagement, AppEnum.Permission.Update)]
        public async Task<IActionResult> Update(int id, [FromBody] UpdateRoleDto dto)
        {
            await _service.UpdateAsync(id, dto);

            return NoContent();
        }

        // DELETE: api/Role/5
        [HttpDelete("{id}")]
        [RequirePermission(AppEnum.Module.UserManagement, AppEnum.Permission.Update)]
        public async Task<IActionResult> Delete(int id)
        {
            await _service.DeleteAsync(id);

            return NoContent();
        }

        [HttpPatch("{id}/status")]
        [RequirePermission(AppEnum.Module.UserManagement, AppEnum.Permission.Update)]
        public async Task<IActionResult> ToggleStatus(int id)
        {
            await _service.ToggleStatusAsync(id);
            return NoContent();
        }
    }
}

using JC.Server.Data;
using JC.Server.Models;
using JC.Server.Modules.Roles;
using JC.Server.Modules.Users;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace JC.Server.Controllers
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
        [AllowAnonymous]
        public async Task<IActionResult> GetAll()
        {
            var roles = await _service.GetAllAsync();

            return Ok(roles);
        }

        // POST: api/Role
        [HttpPost]
        public async Task<IActionResult> Create([FromBody] CreateRoleDto dto)
        {
            if (dto == null) return BadRequest();

            var created = await _service.CreateAsync(dto);

            // Return 201 Created with the created role
            return CreatedAtAction(nameof(GetAll), new { }, created);
        }

        // PUT: api/Role/5
        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] UpdateRoleDto dto)
        {
            if (dto == null) return BadRequest();

            // Ensure the DTO's id matches the route id
            dto.RoleID = id;

            try
            {
                await _service.UpdateAsync(id, dto);
            }
            catch (KeyNotFoundException)
            {
                return NotFound();
            }

            return NoContent();
        }

    }
}

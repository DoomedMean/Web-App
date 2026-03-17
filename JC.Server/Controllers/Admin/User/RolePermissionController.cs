using JC.Server.Attributes;
using JC.Server.Modules.Master.RolePermissions;
using JC.Server.Shared.Classes;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace JC.Server.Controllers.Admin.User
{
    [ApiController]
    [Route("api/master/[controller]")]
    [Authorize]
    public class RolePermissionController : ControllerBase
    {
        private readonly IRolePermissionService _service;

        public RolePermissionController(IRolePermissionService service)
        {
            _service = service;
        }

        /// <summary>
        /// Get all permissions for a specific role
        /// </summary>
        [HttpGet("role/{roleId}")]
        [RequirePermission(AppEnum.Module.UserManagement, AppEnum.Permission.View)]
        public async Task<IActionResult> GetByRoleId(int roleId)
        {
            var permissions = await _service.GetByRoleIdAsync(roleId);
            return Ok(permissions);
        }

        /// <summary>
        /// Get permission for a specific role and module
        /// </summary>
        [HttpGet("role/{roleId}/module/{module}")]
        [RequirePermission(AppEnum.Module.UserManagement, AppEnum.Permission.View)]
        public async Task<IActionResult> GetByRoleAndModule(int roleId, string module)
        {
            var permission = await _service.GetByRoleAndModuleAsync(roleId, module);

            if (permission == null)
                return NotFound();

            return Ok(permission);
        }

        /// <summary>
        /// Get all permissions for current user
        /// </summary>
        [HttpGet("user/me")]
        public async Task<IActionResult> GetMyPermissions()
        {
            var userIdClaim = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;

            if (string.IsNullOrEmpty(userIdClaim) || !int.TryParse(userIdClaim, out int userId))
            {
                return Unauthorized(new { message = "Invalid user token" });
            }

            var permissions = await _service.GetUserPermissionsAsync(userId);
            return Ok(permissions);
        }

        /// <summary>
        /// Check if a role has specific permission
        /// </summary>
        [HttpGet("role/{roleId}/check")]
        [RequirePermission(AppEnum.Module.UserManagement, AppEnum.Permission.View)]
        public async Task<IActionResult> CheckPermission(
            int roleId, 
            [FromQuery] string module, 
            [FromQuery] string permission)
        {
            var hasPermission = await _service.HasPermissionAsync(roleId, module, permission);
            return Ok(new { hasPermission });
        }

        /// <summary>
        /// Create a new permission for a role
        /// </summary>
        [HttpPost]
        [RequirePermission(AppEnum.Module.UserManagement, AppEnum.Permission.Add)]
        public async Task<IActionResult> Create([FromBody] CreateRolePermissionDto dto)
        {
            var created = await _service.CreateAsync(dto);
            return CreatedAtAction(nameof(GetByRoleAndModule), new { roleId = created.RoleID, module = created.Module }, created);
        }

        /// <summary>
        /// Update permission for a role and module
        /// </summary>
        [HttpPut("role/{roleId}/module/{module}")]
        [RequirePermission(AppEnum.Module.UserManagement, AppEnum.Permission.Update)]
        public async Task<IActionResult> Update(
            int roleId, 
            string module, 
            [FromBody] UpdateRolePermissionDto dto)
        {
            await _service.UpdateAsync(roleId, module, dto);
            return NoContent();
        }

        /// <summary>
        /// Bulk update permissions for a role
        /// </summary>
        [HttpPut("role/{roleId}/bulk")]
        [RequirePermission(AppEnum.Module.UserManagement, AppEnum.Permission.Update)]
        public async Task<IActionResult> UpdateBulk(
            int roleId, 
            [FromBody] IEnumerable<UpdateRolePermissionDto> permissions)
        {
            await _service.UpdateBulkAsync(roleId, permissions);
            return NoContent();
        }

        /// <summary>
        /// Delete permission for a role and module
        /// </summary>
        [HttpDelete("role/{roleId}/module/{module}")]
        [RequirePermission(AppEnum.Module.UserManagement, AppEnum.Permission.Update)]
        public async Task<IActionResult> Delete(int roleId, string module)
        {
            await _service.DeleteAsync(roleId, module);
            return NoContent();
        }

        /// <summary>
        /// Delete all permissions for a role
        /// </summary>
        [HttpDelete("role/{roleId}")]
        [RequirePermission(AppEnum.Module.UserManagement, AppEnum.Permission.Update)]
        public async Task<IActionResult> DeleteByRole(int roleId)
        {
            await _service.DeleteByRoleIdAsync(roleId);
            return NoContent();
        }
    }
}

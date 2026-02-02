using JC.Server.Modules.Auths;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace JC.Server.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly IAuthService _authService;

        public AuthController(IAuthService authService)
        {
            _authService = authService;
        }

        [HttpPost("login")]
        [AllowAnonymous]
        public async Task<IActionResult> Login([FromBody] LoginDto dto)
        {
            //var tokenResult = await _authService.LoginAsync(dto);
            //if (tokenResult == null) return Unauthorized();
            //return Ok(tokenResult);
            return Ok();
        }

        [HttpPost("refresh")]
        [AllowAnonymous]
        public async Task<IActionResult> Refresh([FromBody] RefreshDto dto)
        {
            //var tokenResult = await _authService.RefreshAsync(dto);
            //if (tokenResult == null) return Unauthorized();
            //return Ok(tokenResult);
            return Ok();
        }
    }
}

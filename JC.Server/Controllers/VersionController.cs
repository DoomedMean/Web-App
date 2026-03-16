using JC.Server.Services;
using Microsoft.AspNetCore.Mvc;

namespace JC.Server.Controllers;

[ApiController]
[Route("api/[controller]")]
public class VersionController : ControllerBase
{
    private readonly IVersionService _versionService;

    public VersionController(IVersionService versionService)
    {
        _versionService = versionService;
    }

    [HttpGet]
    public IActionResult GetVersion()
    {
        var versionInfo = _versionService.GetVersionInfo();
        return Ok(versionInfo);
    }

    [HttpGet("simple")]
    public IActionResult GetSimpleVersion()
    {
        return Ok(new { version = _versionService.GetVersion() });
    }
}

using JC.Server.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace JC.Server.Controllers;

[ApiController]
[Route("api/[controller]")]
[AllowAnonymous]
public class SharedController : ControllerBase
{
    private readonly IExcelService _excelService;
    private readonly IVersionService _versionService;

    public SharedController(IExcelService excelService, IVersionService versionService)
    {
        _excelService = excelService;
        _versionService = versionService;
    }

    [HttpGet("excel-template")]
    public async Task<IActionResult> DownloadItemsTemplate()
    {
        var fileBytes = await _excelService.GenerateExcelTemplate();
        var fileName = $"Items_Template_{DateTime.Now:yyyyMMddHHmmss}.xlsx";
        return File(fileBytes, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", fileName);
    }

    [HttpGet("version")]
    public IActionResult GetVersion()
    {
        var versionInfo = _versionService.GetVersionInfo();
        return Ok(versionInfo);
    }

    [HttpGet("version-simple")]
    public IActionResult GetSimpleVersion()
    {
        return Ok(new { version = _versionService.GetVersion() });
    }
}

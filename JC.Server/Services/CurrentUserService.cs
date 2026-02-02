using System.Security.Claims;
using Microsoft.AspNetCore.Http;

namespace JC.Server.Services;

public class CurrentUserService : ICurrentUserService
{
    private readonly IHttpContextAccessor _httpContextAccessor;

    public CurrentUserService(IHttpContextAccessor httpContextAccessor)
    {
        _httpContextAccessor = httpContextAccessor;
    }

    private ClaimsPrincipal? User => _httpContextAccessor.HttpContext?.User;

    public bool IsAuthenticated => User?.Identity?.IsAuthenticated == true;

    public string? UserId =>
        User?.FindFirst(ClaimTypes.NameIdentifier)?.Value
        ?? User?.FindFirst("sub")?.Value;

    public string GetUserNameOrDefault(string defaultValue = "system")
    {
        var name = User?.FindFirst(ClaimTypes.Name)?.Value
                   ?? UserId;
        return string.IsNullOrWhiteSpace(name) ? defaultValue : name!;
    }
}

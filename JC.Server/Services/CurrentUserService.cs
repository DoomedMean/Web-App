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

    public string UserId
    {
        get
        {
            if (!IsAuthenticated)
            {
                throw new UnauthorizedAccessException("User is not authenticated");
            }

            var userId = User?.FindFirst(ClaimTypes.NameIdentifier)?.Value
                         ?? User?.FindFirst("sub")?.Value;

            if (string.IsNullOrWhiteSpace(userId))
            {
                throw new InvalidOperationException("User ID claim not found");
            }

            return userId;
        }
    }

    public string GetCurrentUserName()
    {
        if (!IsAuthenticated)
        {
            throw new UnauthorizedAccessException("User is not authenticated");
        }

        var name = User?.FindFirst(ClaimTypes.Name)?.Value
                   ?? UserId;

        if (string.IsNullOrWhiteSpace(name))
        {
            throw new InvalidOperationException("User name claim not found");
        }

        return name;
    }
}

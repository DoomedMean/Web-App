using JC.Server.Attributes;
using JC.Server.Data;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace JC.Server.Middlewares
{
    public class PermissionMiddleware
    {
        private readonly RequestDelegate _next;

        public PermissionMiddleware(RequestDelegate next)
        {
            _next = next;
        }

        public async Task InvokeAsync(HttpContext context, AppDbContext dbContext)
        {
            // Get the endpoint
            var endpoint = context.GetEndpoint();
            
            // Check if endpoint has RequirePermission attribute
            var permissionAttribute = endpoint?.Metadata.GetMetadata<RequirePermissionAttribute>();
            
            if (permissionAttribute != null)
            {
                // User must be authenticated
                if (!context.User.Identity?.IsAuthenticated ?? true)
                {
                    context.Response.StatusCode = StatusCodes.Status401Unauthorized;
                    await context.Response.WriteAsJsonAsync(new { message = "Unauthorized" });
                    return;
                }

                // Get user ID from claims
                var userIdClaim = context.User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
                
                if (string.IsNullOrEmpty(userIdClaim) || !int.TryParse(userIdClaim, out int userId))
                {
                    context.Response.StatusCode = StatusCodes.Status401Unauthorized;
                    await context.Response.WriteAsJsonAsync(new { message = "Invalid user token" });
                    return;
                }

                // Get user's role
                var user = await dbContext.Users
                    .Include(u => u.Role)
                    .ThenInclude(r => r.RolePermissions)
                    .FirstOrDefaultAsync(u => u.UserID == userId);

                if (user == null)
                {
                    context.Response.StatusCode = StatusCodes.Status401Unauthorized;
                    await context.Response.WriteAsJsonAsync(new { message = "User not found" });
                    return;
                }

                // Check if user's role is active
                if (!user.Role.isActive)
                {
                    context.Response.StatusCode = StatusCodes.Status403Forbidden;
                    await context.Response.WriteAsJsonAsync(new { message = "Your role is inactive. Please contact administrator." });
                    return;
                }

                // Check permission
                var rolePermission = user.Role.RolePermissions
                    .FirstOrDefault(rp => rp.Module.Equals(permissionAttribute.Module, StringComparison.OrdinalIgnoreCase));

                if (rolePermission == null)
                {
                    context.Response.StatusCode = StatusCodes.Status403Forbidden;
                    await context.Response.WriteAsJsonAsync(new 
                    { 
                        message = $"Access denied. You don't have access to {permissionAttribute.Module} module." 
                    });
                    return;
                }

                // Check specific permission
                var hasPermission = permissionAttribute.Permission.ToLower() switch
                {
                    "view" => rolePermission.View,
                    "add" => rolePermission.Add,
                    "update" => rolePermission.Update,
                    _ => false
                };

                if (!hasPermission)
                {
                    context.Response.StatusCode = StatusCodes.Status403Forbidden;
                    await context.Response.WriteAsJsonAsync(new 
                    { 
                        message = $"Access denied. You don't have '{permissionAttribute.Permission}' permission for {permissionAttribute.Module} module." 
                    });
                    return;
                }
            }

            // If no attribute or permission check passed, continue
            await _next(context);
        }
    }

    public static class PermissionMiddlewareExtensions
    {
        public static IApplicationBuilder UsePermissionValidation(this IApplicationBuilder builder)
        {
            return builder.UseMiddleware<PermissionMiddleware>();
        }
    }
}

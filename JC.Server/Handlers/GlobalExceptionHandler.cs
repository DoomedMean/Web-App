using JC.Server.Models;
using JC.Server.Services;
using Microsoft.AspNetCore.Diagnostics;
using System.ComponentModel.DataAnnotations;

namespace JC.Server.Handlers
{
    public class GlobalExceptionHandler : IExceptionHandler
    {
        private readonly ILogger<GlobalExceptionHandler> _logger;

        public GlobalExceptionHandler(ILogger<GlobalExceptionHandler> logger)
        {
            _logger = logger;
        }

        public async ValueTask<bool> TryHandleAsync(
            HttpContext httpContext,
            Exception exception,
            CancellationToken cancellationToken)
        {
            var traceId = httpContext.TraceIdentifier;
            var currentUserService = httpContext.RequestServices.GetService<ICurrentUserService>();

            // For store operations, use StoreCustomerID from route; for warehouse, use authenticated user
            string userName;
            if (httpContext.Request.Path.StartsWithSegments("/api/store"))
            {
                // Extract StoreCustomerID from route if available
                var routeValues = httpContext.Request.RouteValues;
                userName = routeValues.TryGetValue("StoreCustomerID", out var customerId) 
                    ? $"Customer:{customerId}" 
                    : "Anonymous";
            }
            else
            {
                // Warehouse management - use authenticated user
                userName = currentUserService?.IsAuthenticated == true 
                    ? currentUserService.GetCurrentUserName() 
                    : "Anonymous";
            }

            var timeStamp = DateTime.Now;

            var statusCode = exception switch
            {
                ValidationException => StatusCodes.Status400BadRequest,
                InvalidOperationException => StatusCodes.Status409Conflict,
                KeyNotFoundException => StatusCodes.Status404NotFound,
                _ => StatusCodes.Status500InternalServerError
            };

            if (statusCode >= 500)
            {
                _logger.LogError(exception,
                    "[{Timestamp}]Unhandled server error: {Message}. TraceId: {TraceId}. User:{UserName}",
                    timeStamp, exception.Message, traceId, userName);
            }
            else if (statusCode == StatusCodes.Status409Conflict)
            {
                _logger.LogWarning(exception,
                    "[{Timestamp}]Conflict occurred: {Message}. TraceId: {TraceId}. User: {UserName})",
                    timeStamp, exception.Message, traceId, userName);
            }
            else
            {
                _logger.LogInformation(exception,
                    "[{Timestamp}]Handled exception: {Message}. TraceId: {TraceId}. User: {UserName}",
                    timeStamp, exception.Message, traceId, userName);
            }

            httpContext.Response.StatusCode = statusCode;

            await httpContext.Response.WriteAsJsonAsync(new
            {
                status = statusCode,
                message = statusCode == StatusCodes.Status500InternalServerError
                          ? "An unexpected error occurred."
                          : exception.Message,
                traceId
            }, cancellationToken);

            return true;
        }
    }
}

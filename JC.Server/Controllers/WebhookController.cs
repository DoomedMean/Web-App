using Microsoft.AspNetCore.Mvc;
using Sindika.AspNet.Midtrans.Enums;
using Sindika.AspNet.Midtrans.Filters;
using Sindika.AspNet.Midtrans.ModelBinders;
using Sindika.AspNet.Midtrans.Models.Notification;

namespace JC.Server.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class WebhookController : ControllerBase
    {
        private readonly ILogger<WebhookController> _logger;

        public WebhookController(ILogger<WebhookController> logger)
        {
            _logger = logger;
        }

        [HttpPost("/midtrans")]
        [ValidateMidtransSignature]
        public IActionResult Handle(
            [ModelBinder(BinderType = typeof(MidtransNotificationBinder))]
        MidtransNotification notification)
        {
            // Update order status in your database
            switch (notification.TransactionStatus)
            {
                case TransactionStatus.Settlement:
                    _logger.LogInformation("Payment successful for order {OrderId}", notification.OrderId);
                    // Mark order as paid
                    break;
                case TransactionStatus.Pending:
                    _logger.LogInformation("Payment pending for order {OrderId}", notification.OrderId);
                    break;
                case TransactionStatus.Deny:
                case TransactionStatus.Cancel:
                case TransactionStatus.Expire:
                    _logger.LogWarning("Payment failed for order {OrderId}", notification.OrderId);
                    // Mark order as failed/cancelled
                    break;
            }

            return Ok();
        }
    }
}

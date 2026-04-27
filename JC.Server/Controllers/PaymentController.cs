using JC.Server.Shared.DTOs;
using Microsoft.AspNetCore.Mvc;
using Sindika.AspNet.Midtrans.Contracts;
using Sindika.AspNet.Midtrans.Models.Common;
using Sindika.AspNet.Midtrans.Models.Request.Snap;

namespace JC.Server.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class PaymentController : ControllerBase
    {
        private readonly IMidtransClient _midtrans;

        public PaymentController(IMidtransClient midtrans)
        {
            _midtrans = midtrans;
        }

        [HttpPost]
        public async Task<IActionResult> CreatePayment([FromBody] PaymentRequest request)
        {
            var snapRequest = new SnapTransactionRequest
            {
                TransactionDetails = new TransactionDetails
                {
                    OrderId = $"ORDER-{Guid.NewGuid():N}",
                    GrossAmount = request.Amount
                },
                CustomerDetails = new CustomerDetails
                {
                    Email = request.Email,
                    FirstName = request.FirstName
                }
            };

            var response = await _midtrans.Snap.CreateTransactionAsync(snapRequest);

            return Ok(new
            {
                token = response.Token,
                redirectUrl = response.RedirectUrl
            });
        }
    }
}

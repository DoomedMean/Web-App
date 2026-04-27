using Sindika.AspNet.Midtrans.Models.Common;

namespace JC.Server.Shared.DTOs
{
    public class PaymentRequest
    {
        public string OrderId { get; set; } = string.Empty;
        public decimal Amount { get; set; }
        public string? FirstName { get; set; }
        public string? LastName { get; set; }
        public string? Email { get; set; }
        public string? Phone { get; set; }
        public BillingAddress? BillingAddress { get; set; }
        public ShippingAddress? ShippingAddress { get; set; }
    }
}

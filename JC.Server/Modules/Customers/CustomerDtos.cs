using System;

namespace JC.Server.Modules.Customers
{
    public class CustomerDto
    {
        public int CustomerID { get; set; }
        public string CustomerName { get; set; } = null!;
        public string? Description { get; set; }
        public bool isActive { get; set; }
        public DateTime CreatedAt { get; set; }
        public string CreatedBy { get; set; } = null!;
        public DateTime UpdatedAt { get; set; }
        public string UpdatedBy { get; set; } = null!;
    }

    public class CreateCustomerDto
    {
        public string CustomerName { get; set; } = null!;
        public string? Description { get; set; }
        public bool IsActive { get; set; } = true;
    }

    public class UpdateCustomerDto
    {
        public int CustomerID { get; set; }
        public string CustomerName { get; set; } = null!;
        public string? Description { get; set; }
        public bool? IsActive { get; set; }
    }
}

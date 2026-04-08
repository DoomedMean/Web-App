using JC.Server.Models;
using JC.Server.Shared.Classes;

namespace JC.Server.Modules.Sales.CustomerOrders
{
    public class CustomerOrderDto
    {
        public int StoreCustomerOrderID { get; set; }
        public string StoreCustomerAccountID { get; set; } = null!;
        public string? StoreCustomerOrderNo { get; set; }
        public string ReceiverName { get; set; } = null!;
        public string ReceiverPhoneNumber { get; set; } = null!;
        public string ReceiverAddress { get; set; } = null!;
        public string PaymentMethod { get; set; } = null!;
        public string? Note { get; set; }
        public decimal TotalDiscount { get; set; }
        public decimal TotalPrice { get; set; }
        public decimal FinalPrice { get; set; }
        public string? Status { get; set; }
        public DateTime CreatedAt { get; set; }
        public List<StoreCustomerOrderDetailDto>? details { get; set; }
    }

    public class CreateAdminOrderDto
    {
        public string StoreCustomerAccountID { get; set; } = null!;
        public string ReceiverName { get; set; } = null!;
        public string ReceiverPhoneNumber { get; set; } = null!;
        public int StoreCustomerAddressID { get; set; }
        public string PaymentMethod { get; set; } = null!;
        public string? Note { get; set; }
        public string Status { get; set; } = "WaitingPayment";
        public List<AdminOrderDetailDto> Details { get; set; } = new();
    }

    public class AdminOrderDetailDto
    {
        public int ProductID { get; set; }
        public string ProductCode { get; set; } = null!;
        public string ProductName { get; set; } = null!;
        public int UomID { get; set; }
        public string UomCode { get; set; } = null!;
        public string UomName { get; set; } = null!;
        public int Qty { get; set; }
        public decimal PricePerUom { get; set; }
    }

    public class StoreCustomerOrderDetailDto
    {
        public string ProductCode { get; set; } = null!;
        public string ProductName { get; set; } = null!;
        public string UomCode { get; set; } = null!;
        public string UomName { get; set; } = null!;
        public int Qty { get; set; }
        public decimal PricePerUom { get; set; }
        public decimal TotalPriceItem { get; set; }
    }

    public class CreateCustomerOrderDto
    {
        public string CustomerAccountID { get; set; } = null!;
        public string ReceiverName { get; set; } = null!;
        public string ReceiverPhoneNumber { get; set; } = null!;
        public int StoreCustomerAddressID { get; set; }
        public string PaymentMethod { get; set; } = null!;
        public string? Note { get; set; }
        public string Status { get; set; } = AppEnum.StoreStatusOrder.WaitingPayment.ToString();
    }

    public class CreateCustomerOrderDetailDto
    {
        public string CustomerAccountID { get; set; } = null!;
        public string ReceiverName { get; set; } = null!;
        public string ReceiverPhoneNumber { get; set; } = null!;
        public int CustomerAddressID { get; set; }
        public string PaymentMethod { get; set; } = null!;
        public string? Note { get; set; }
        public string Status { get; set; } = AppEnum.StoreStatusOrder.WaitingPayment.ToString();
    }

    public class StockDeductionResult
    {
        public bool Success { get; set; }
        public List<InsufficientStockItem>? InsufficientItems { get; set; }
    }

    public class InsufficientStockItem
    {
        public string ProductCode { get; set; } = null!;
        public string ProductName { get; set; } = null!;
        public string UomName { get; set; } = null!;    // order UOM (e.g. "Box")
        public int OrderQty { get; set; }               // qty in order UOM
        public int Required { get; set; }               // qty in base unit
        public int Available { get; set; }              // stock in base unit
        public int Shortage { get; set; }               // shortage in base unit
    }

    public class CustomerOrderFilterRequest
    {
        public int Page { get; set; } = 1;
        public int PageSize { get; set; } = 10;

        public string? SearchTerm { get; set; }

        public int CustomerID { get; set; }

        public string? Status { get; set; }

        public DateTime? OrderDateFrom { get; set; }
        public DateTime? OrderDateTo { get; set; }
    }

    public class UpdateCustomerOrderDto
    {
        public int CustomerID { get; set; }
        public int LocationID { get; set; }
        public DateTime OrderDate { get; set; }
        public string Status { get; set; } = null!;
        public List<UpdateCustomerOrderDetailDto> Details { get; set; } = new List<UpdateCustomerOrderDetailDto>();
    }

    public class UpdateCustomerOrderDetailDto
    {
        public int? SalesOrderDetailID { get; set; }
        public int ProductID { get; set; }
        public int UomID { get; set; }
        public int Qty { get; set; }
        public decimal PricePerUoM { get; set; }
    }
}

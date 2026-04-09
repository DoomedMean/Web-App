namespace JC.Server.Shared.Classes
{
    public class AppEnum
    {
        public enum StatusDocument
        {
            Draft,
            Approve,
            Partial,
            Complete,
            Close,
            Void
        }

        public enum StatusMaster
        {
            Active,
            Inactive
        }

        public enum Module
        {
            MasterData,
            PurchaseOrder,
            PurchaseReceipt,
            PurchaseReturn,
            SalesOrder,
            SalesDelivery,
            SalesReturn,
            StockAdjustment,
            StockInformation,
            StockMovement,
            StockOpname,
            StockPlacement,
            Ecommerce,
            UserManagement,
        }

        public enum Permission
        {
            View,
            Add,
            Update,
        }

        public enum StoreStatusOrder
        {
            Active,
            WaitingPayment,
            VerifyingPayment,
            Paid,
            ReadyForShipment,
            Shipping,
            Delivered,
            Completed,
            Void, 
            Returned, 
            Refund,
        }
    }
}
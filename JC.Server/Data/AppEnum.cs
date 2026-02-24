namespace JC.Server.Data
{
    public class AppEnum
    {
        public enum StatusDocument
        {
            Draft,
            Approved,
            PartiallyReceived,
            FullyReceived,
            Completed,
            Cancelled
        }

        public enum StatusMaster
        {
            Active,
            Inactive
        }
    }
}

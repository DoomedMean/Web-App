namespace JC.Server.Data
{
    public class AppEnum
    {
        public enum StatusDocument
        {
            Draft,
            Approved,
            Partial,
            Complete,
            Close,
            Cancelled
        }

        public enum StatusMaster
        {
            Active,
            Inactive
        }
    }
}

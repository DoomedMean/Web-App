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
    }
}

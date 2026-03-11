using JC.Server.Shared.Classes;

namespace JC.Server.Attributes
{
    /// <summary>
    /// Attribute to specify required permissions for a controller action.
    /// Use this to protect endpoints based on module and permission type.
    /// </summary>
    [AttributeUsage(AttributeTargets.Method | AttributeTargets.Class, AllowMultiple = false)]
    public class RequirePermissionAttribute : Attribute
    {
        public string Module { get; }
        public string Permission { get; }

        /// <summary>
        /// Creates a permission requirement attribute
        /// </summary>
        /// <param name="module">Module name (e.g., "MasterData", "PurchaseOrder")</param>
        /// <param name="permission">Permission type: "View", "Add", or "Update"</param>
        public RequirePermissionAttribute(AppEnum.Module module, AppEnum.Permission permission)
        {
            Module = module.ToString();
            Permission = permission.ToString();
        }
    }
}

namespace JC.Server.Modules.Master.RolePermissions
{
    public class RolePermissionDto
    {
        public int RoleID { get; set; }
        public string Module { get; set; } = string.Empty;
        public bool View { get; set; }
        public bool Add { get; set; }
        public bool Update { get; set; }
    }

    public class CreateRolePermissionDto
    {
        public int RoleID { get; set; }
        public string Module { get; set; } = string.Empty;
        public bool View { get; set; }
        public bool Add { get; set; }
        public bool Update { get; set; }
    }

    public class UpdateRolePermissionDto
    {
        public string Module { get; set; } = string.Empty;
        public bool View { get; set; }
        public bool Add { get; set; }
        public bool Update { get; set; }
    }
}

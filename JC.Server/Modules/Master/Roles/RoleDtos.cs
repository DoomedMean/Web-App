using System;
using JC.Server.Modules.Master.RolePermissions;

namespace JC.Server.Modules.Master.Roles
{
    public class RoleDto
    {
        public int RoleID { get; set; }
        public string RoleName { get; set; } = null!;
        public string? Description { get; set; }
        public bool isActive { get; set; }
        public List<RolePermissionDto> Permissions { get; set; } = new();
    }

    public class CreateRoleDto
    {
        public string? RoleName { get; set; }
        public string? Description { get; set; }
        public bool IsActive { get; set; } = true;
        public List<CreateRolePermissionDto>? Permissions { get; set; }
    }

    public class UpdateRoleDto
    {
        public int RoleID { get; set; }
        public string? RoleName { get; set; }
        public string? Description { get; set; }
        public bool? IsActive { get; set; }
        public List<UpdateRolePermissionDto>? Permissions { get; set; }
    }
}

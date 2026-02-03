using System;

namespace JC.Server.Modules.Auths
{
    public class AuthDto
    {
        public int UserID { get; set; }
        public string UserName { get; set; } = null!;
        public string? Password { get; set; }
        public int RoleID { get; set; }
        public string RoleName { get; set; } = null!;
        public bool isActive { get; set; }
        public DateTime CreatedAt { get; set; }
        public string CreatedBy { get; set; } = null!;
        public DateTime UpdatedAt { get; set; }
        public string UpdatedBy { get; set; } = null!;
    }

    //public class CreateAuthDto
    //{
    //    public string UserName { get; set; } = null!;
    //    public string Password { get; set; } = null!;
    //    public int RoleID { get; set; }
    //    public bool IsActive { get; set; } = true;
    //    public string? CreatedBy { get; set; }
    //}

    //public class UpdateAuthDto
    //{
    //    public string? UserName { get; set; }
    //    public string? Password { get; set; }
    //    public int? RoleID { get; set; }
    //    public bool? IsActive { get; set; }
    //    public string? UpdatedBy { get; set; }
    //}

    public record LoginDto(string userName, string password);
    public record RefreshDto(string RefreshToken);
}

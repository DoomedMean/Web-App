using System;

namespace JC.Server.Modules.Auths
{
    public record LoginRequestDto(string userName, string password, bool forceLogin = false);
    public record RefreshDto(string RefreshToken);

    public class LoginResponseDto
    {
        public int UserID { get; set; }
        public string UserName { get; set; } = null!;
        public int RoleID { get; set; }
        public string RoleName { get; set; } = null!;
        public bool IsActive { get; set; }
        public string Token { get; set; } = null!;
        public string? RefreshToken { get; set; }
        public bool RequiresConfirmation { get; set; }
        public string? WarningMessage { get; set; }
        public DateTime? LastActiveSessionAt { get; set; }
        public string? LastActiveSessionIp { get; set; }
    }
}

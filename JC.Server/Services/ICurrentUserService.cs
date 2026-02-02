namespace JC.Server.Services;

public interface ICurrentUserService
{
    bool IsAuthenticated { get; }
    string? UserId { get; }
    string GetUserNameOrDefault(string defaultValue = "system");
}

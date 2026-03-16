namespace JC.Server.Services;

public interface IVersionService
{
    string GetVersion();
    string GetCommitHash();
    string GetBuildDate();
    VersionInfo GetVersionInfo();
}

public class VersionInfo
{
    public string Version { get; set; } = string.Empty;
    public string CommitHash { get; set; } = string.Empty;
    public string BuildDate { get; set; } = string.Empty;
    public string Environment { get; set; } = string.Empty;
}

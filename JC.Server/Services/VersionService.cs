using System.Diagnostics;
using System.Reflection;

namespace JC.Server.Services;

public class VersionService : IVersionService
{
    private readonly IConfiguration _configuration;
    private readonly IWebHostEnvironment _environment;
    private readonly string _version;
    private readonly string _commitHash;
    private readonly string _buildDate;

    public VersionService(IConfiguration configuration, IWebHostEnvironment environment)
    {
        _configuration = configuration;
        _environment = environment;

        // Get version from assembly (Nerdbank.GitVersioning sets this during build)
        var assembly = Assembly.GetExecutingAssembly();

        // Get full informational version (includes commit hash and metadata)
        var informationalVersion = assembly.GetCustomAttribute<AssemblyInformationalVersionAttribute>()?.InformationalVersion ?? "0.0.0";

        // Get simple version (major.minor.patch)
        var assemblyVersion = assembly.GetCustomAttribute<AssemblyFileVersionAttribute>()?.Version ?? "0.0.0";

        // Parse version and commit hash from informational version
        // Format: 1.0.0+abc123 or 1.0.0-preview.1+abc123
        var versionParts = informationalVersion.Split('+');
        _version = versionParts[0];

        // Get commit hash from Nerdbank.GitVersioning metadata or environment variable (for CI/CD)
        if (versionParts.Length > 1)
        {
            // Extract commit hash from metadata (format: +g{hash})
            var metadata = versionParts[1];
            _commitHash = metadata.StartsWith('g') ? metadata.Substring(1) : metadata;
        }
        else
        {
            _commitHash = Environment.GetEnvironmentVariable("GIT_COMMIT") ?? "local";
        }

        // Get build date from configuration or file creation time
        var buildDateFromConfig = _configuration["BuildDate"];
        if (!string.IsNullOrEmpty(buildDateFromConfig))
        {
            _buildDate = buildDateFromConfig;
        }
        else if (!string.IsNullOrEmpty(assembly.Location))
        {
            _buildDate = File.GetCreationTimeUtc(assembly.Location).ToString("yyyy-MM-dd HH:mm:ss UTC");
        }
        else
        {
            _buildDate = DateTime.UtcNow.ToString("yyyy-MM-dd HH:mm:ss UTC");
        }
    }

    public string GetVersion() => _version;

    public string GetCommitHash() => _commitHash;

    public string GetBuildDate() => _buildDate;

    public VersionInfo GetVersionInfo()
    {
        return new VersionInfo
        {
            Version = _version,
            CommitHash = _commitHash,
            BuildDate = _buildDate,
            Environment = _environment.EnvironmentName
        };
    }
}

using JC.Server.Data;
using JC.Server.Middlewares;
using JC.Server.Services;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using System.Text;

var builder = WebApplication.CreateBuilder(args);
var activeKey = builder.Configuration.GetConnectionString("Active");
if (string.IsNullOrWhiteSpace(activeKey))
{
    throw new InvalidOperationException($"Connection string for key '{activeKey}' is missing in appsettings.json!");
}

// Add services to the container.
builder.Services.AddDbContext<AppDbContext>(options =>
{
    options.UseSqlServer(builder.Configuration.GetConnectionString(activeKey),
        sqlOptions => sqlOptions.EnableRetryOnFailure());
    //options.EnableSensitiveDataLogging(); //Comment this for Production
});

builder.Services.AddControllers();

// Get JWT Settings
var jwtSettings = builder.Configuration.GetSection("JwtSettings");
var secretKey = jwtSettings["SecretKey"];
var issuer = jwtSettings["Issuer"];
var audience = jwtSettings["Audience"];

// Validate JWT SecretKey
if (string.IsNullOrWhiteSpace(secretKey))
{
    throw new InvalidOperationException(
        "JWT SecretKey is not configured! " +
        "Please set it in appsettings.Development.json for development " +
        "or use Environment Variables for production.");
}

// Configure authentication with proper JWT validation
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.RequireHttpsMetadata = false;
        options.SaveToken = true;
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            ValidIssuer = issuer,
            ValidAudience = audience,
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secretKey!)),
            ClockSkew = TimeSpan.Zero
        };
    });
//// Register users repository and service
//builder.Services.AddScoped<JC.Server.Modules.Users.IUserRepository, JC.Server.Modules.Users.UserRepository>();
//builder.Services.AddScoped<JC.Server.Modules.Users.IUserService, JC.Server.Modules.Users.UserService>();
//// Register roles repository and service
//builder.Services.AddScoped<JC.Server.Modules.Roles.IRoleRepository, JC.Server.Modules.Roles.RoleRepository>();
//builder.Services.AddScoped<JC.Server.Modules.Roles.IRoleService, JC.Server.Modules.Roles.RoleService>();

builder.Services.AddModuleServices();

builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowReact",
        policy =>
        {
            if (builder.Environment.IsDevelopment())
            {
                policy
                    //.WithOrigins("http://localhost:60404")
                    .AllowAnyOrigin()
                    .AllowAnyHeader()
                    .AllowAnyMethod();
            }
            else
            {
                policy
                    .WithOrigins(
                        "https://yourdomain.com",
                        "https://www.yourdomain.com"
                    )
                    .AllowAnyHeader()
                    .AllowAnyMethod();
            }
        });
});
// Register CurrentUserService and IHttpContextAccessor for getting authenticated user info
builder.Services.AddHttpContextAccessor();
builder.Services.AddScoped<ICurrentUserService, CurrentUserService>();
builder.Services.AddScoped<IJwtTokenService, JwtTokenService>();

// Register background services
builder.Services.AddHostedService<TokenCleanupService>();
//builder.Services.AddHostedService<DatabaseMaintenanceService>();

// Learn more about configuring OpenAPI at https://aka.ms/aspnet/openapi
builder.Services.AddOpenApi();

var app = builder.Build();

app.UseDefaultFiles();
app.MapStaticAssets();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

// Only use HTTPS redirection in production
if (!app.Environment.IsDevelopment())
{
    app.UseHttpsRedirection();
}

app.UseCors("AllowReact");

app.UseAuthentication();

// Add token validation middleware after authentication
app.UseTokenValidation();

app.UseAuthorization();

app.MapControllers();

app.MapFallbackToFile("/index.html");

app.Run();

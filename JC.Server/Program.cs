using JC.Server.Data;
using JC.Server.Services;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using System.Diagnostics;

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
// Configure authentication (default scheme) to satisfy [Authorize] usage
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        // Minimal configuration for development. Adjust TokenValidationParameters for production.
        options.RequireHttpsMetadata = false;
        options.SaveToken = true;
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = false,
            ValidateAudience = false,
            ValidateIssuerSigningKey = false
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
builder.Services.AddScoped<JC.Server.Services.ICurrentUserService, JC.Server.Services.CurrentUserService>();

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

app.UseAuthorization();

app.MapControllers();

app.MapFallbackToFile("/index.html");

app.Run();

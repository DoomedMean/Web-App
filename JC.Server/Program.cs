using Microsoft.EntityFrameworkCore;
using System.Diagnostics;
using JC.Server.Data;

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

app.UseHttpsRedirection();

app.UseAuthorization();

app.MapControllers();

app.MapFallbackToFile("/index.html");

app.Run();

using JC.Server.Data;
using JC.Server.Middlewares;
using JC.Server.Services;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.HttpOverrides;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Serilog;
using Serilog.Events;
using System.Text;

// Helper method to get MongoDB connection string (environment variable or appsettings)
static string GetMongoConnectionString(IConfiguration configuration)
{
    var mongoConnectionString = configuration["JCLog"];
    if (string.IsNullOrWhiteSpace(mongoConnectionString))
    {
        var activeKey = configuration["MongoDB:ConnectionStrings:Active"];
        if (!string.IsNullOrWhiteSpace(activeKey))
        {
            mongoConnectionString = configuration[$"MongoDB:ConnectionStrings:{activeKey}"];
        }
    }
    return mongoConnectionString ?? string.Empty;
}

// Configure Serilog BEFORE creating the builder (Bootstrap logger - Console + File)
Log.Logger = new LoggerConfiguration()
    .MinimumLevel.Information()
    .WriteTo.Console(
        theme: Serilog.Sinks.SystemConsole.Themes.AnsiConsoleTheme.Code,
        outputTemplate: "[{Timestamp:yyyy-MM-dd HH:mm:ss} {Level:u3}] {Message:lj}{NewLine}{Exception}"
        )
    .WriteTo.File(
        path: "Logs/log-.log",
        rollingInterval: RollingInterval.Day,
        retainedFileCountLimit: 30,
        outputTemplate: "[{Timestamp:yyyy-MM-dd HH:mm:ss} {Level:u3}] {Message:lj}{NewLine}{Exception}"
    )
    .CreateBootstrapLogger();

try
{
    Log.Information("=== JC.Server Application Starting ===");

    var builder = WebApplication.CreateBuilder(args);

    // Replace default logging with Serilog (Full configuration)
    builder.Host.UseSerilog((context, services, configuration) => configuration
        .MinimumLevel.Debug()
        .MinimumLevel.Override("Microsoft", LogEventLevel.Information)
        .MinimumLevel.Override("Microsoft.AspNetCore", LogEventLevel.Warning)
        .MinimumLevel.Override("Microsoft.EntityFrameworkCore.Database.Command", LogEventLevel.Warning)
        .Enrich.FromLogContext()
        .Enrich.WithMachineName()
        .Enrich.WithThreadId()
        .Enrich.WithProperty("Environment", context.HostingEnvironment.EnvironmentName)
        .WriteTo.Console(
            theme: Serilog.Sinks.SystemConsole.Themes.AnsiConsoleTheme.Code,
            outputTemplate: "[{Timestamp:yyyy-MM-dd HH:mm:ss} {Level:u3}] {Message:lj}{NewLine}{Exception}"
            )
        .WriteTo.File(
            path: "Logs/log-.log",
            rollingInterval: RollingInterval.Day,
            retainedFileCountLimit: 30,
            outputTemplate: "[{Timestamp:yyyy-MM-dd HH:mm:ss} {Level:u3}] {Message:lj}{NewLine}{Exception}"
        )
        .WriteTo.MongoDB(
            databaseUrl: GetMongoConnectionString(context.Configuration) + "/" + context.Configuration["MongoDB:DatabaseName"],
            collectionName: context.Configuration["MongoDB:CollectionName"] ?? "ApplicationLogs",
            batchPostingLimit: 10,  // Flush after just 10 logs (default is 50)
            period: TimeSpan.FromSeconds(2)  // Flush every 2 seconds (default is 2)
        )
    );

    Log.Information("Serilog configured successfully");

    // Test MongoDB Connection
    try
    {
        // Read MongoDB connection string from environment variable or configuration
        // Priority: Environment Variable (JCLog) > appsettings
        var mongoConnectionString = GetMongoConnectionString(builder.Configuration);
        if (string.IsNullOrWhiteSpace(mongoConnectionString))
        {
            Log.Warning("MongoDB connection string not configured - skipping connection test");
        }
        else
        {
            var mongoDatabase = builder.Configuration["MongoDB:DatabaseName"];

            var mongoClient = new MongoDB.Driver.MongoClient(mongoConnectionString);
            var database = mongoClient.GetDatabase(mongoDatabase);

            // Simple ping to test connection
            var pingCommand = new MongoDB.Bson.BsonDocument("ping", 1);
            await database.RunCommandAsync<MongoDB.Bson.BsonDocument>(pingCommand);

            Log.Information("MongoDB connection successful!");
        }
    }
    catch (Exception ex)
    {
        Log.Warning(ex, "MongoDB connection failed - Logs will only go to Console and File");
    }

    // Read connection string from environment variable or configuration
    // Priority: Environment Variable (JC) > appsettings
    var connectionString = builder.Configuration["JC"];
    if (string.IsNullOrWhiteSpace(connectionString))
    {
        // Fallback to appsettings configuration
        var activeKey = builder.Configuration.GetConnectionString("Active");
        if (string.IsNullOrWhiteSpace(activeKey))
        {
            Log.Fatal("Connection string 'Active' key is missing in setting");
            throw new InvalidOperationException("Connection string 'Active' key is missing in configuration");
        }
        connectionString = builder.Configuration.GetConnectionString(activeKey);
        Log.Information("Database Configuration - Using appsettings");
    }
    else
    {
        Log.Information("Database Configuration - Using environment variable (JC)");
    }

    if (string.IsNullOrWhiteSpace(connectionString))
    {
        Log.Fatal("Connection string is missing or empty");
        throw new InvalidOperationException("Connection string is missing or empty");
    }

    // Add services to the container.
    builder.Services.AddDbContext<AppDbContext>(options =>
    {
        options.UseSqlServer(connectionString,
            sqlOptions => sqlOptions.EnableRetryOnFailure());
        //options.EnableSensitiveDataLogging(); //Comment this for Production
    });

    builder.Services.AddControllers();

    // Get JWT Settings
    // Priority: Environment Variable (SecretKey) > appsettings
    var jwtSettings = builder.Configuration.GetSection("JwtSettings");
    var secretKey = builder.Configuration["SecretKey"];
    if (string.IsNullOrWhiteSpace(secretKey))
    {
        // Fallback to appsettings
        secretKey = jwtSettings["SecretKey"];
        Log.Information("JWT Configuration - Using appsettings");
    }
    else
    {
        Log.Information("JWT Configuration - Using environment variable (SecretKey)");
    }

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
            options.RequireHttpsMetadata = true;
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

            options.Events = new JwtBearerEvents
            {
                OnMessageReceived = context =>
                {
                    var token = context.Request.Cookies["token"];

                    if (string.IsNullOrEmpty(token))
                    {
                        var authHeader = context.Request.Headers["Authorization"].ToString();
                        if (!string.IsNullOrEmpty(authHeader) && authHeader.StartsWith("Bearer "))
                        {
                            token = authHeader[7..].Trim();
                        }
                    }

                    if (!string.IsNullOrEmpty(token))
                    {
                        context.Token = token;
                    }

                    return Task.CompletedTask;
                }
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
                    // Option 1: Allow all origins (easiest for development)
                    policy
                        .SetIsOriginAllowed(origin => true) // Allow any origin in development
                        .AllowCredentials() // Required for cookies
                        .AllowAnyHeader()
                        .AllowAnyMethod();

                    //Option 2: Explicit origins(uncomment if you want more control)
                    //policy
                    //.WithOrigins(
                    //"http://localhost:5173",       // React dev server (HTTP)
                    //"https://localhost:7017",      // API server (HTTPS)
                    //"http://192.168.1.7:5173",     // Mobile access
                    //"https://192.168.1.7:7017"     // Mobile HTTPS
                    //)
                    //.AllowCredentials()
                    //.AllowAnyHeader()
                    //.AllowAnyMethod();
                }
                else
                {
                    // Production: Allow ngrok and specific domains
                    policy
                        .SetIsOriginAllowed(origin =>
                            origin.EndsWith(".ngrok-free.dev") ||
                            origin.EndsWith(".ngrok.io") ||
                            origin.EndsWith(".ngrok-free.app"))
                        .AllowCredentials() // Required for cookies
                        .AllowAnyHeader()
                        .AllowAnyMethod()
                        .WithExposedHeaders("Content-Disposition");
                }
            });
    });
    // Register CurrentUserService and IHttpContextAccessor for getting authenticated user info
    builder.Services.AddHttpContextAccessor();
    builder.Services.AddScoped<ICurrentUserService, CurrentUserService>();
    builder.Services.AddScoped<IJwtTokenService, JwtTokenService>();

    Log.Information("Services configured successfully");

    // Register background services
    builder.Services.AddHostedService<TokenCleanupService>();
    //builder.Services.AddHostedService<DatabaseMaintenanceService>();
    Log.Information("Background services registered");

    // Learn more about configuring OpenAPI at https://aka.ms/aspnet/openapi
    builder.Services.AddOpenApi();

    Log.Information("Building application...");
    var app = builder.Build();

    // Test SQL Server connection
    Log.Information("Connecting to SQL Server...");
    try
    {
        using (var scope = app.Services.CreateScope())
        {
            var dbContext = scope.ServiceProvider.GetRequiredService<AppDbContext>();
            await dbContext.Database.CanConnectAsync();
            Log.Information("SQL Server connection successful!");
        }
    }
    catch (Exception ex)
    {
        Log.Error(ex, "SQL Server connection failed!");
        throw; // Stop application if database is not available
    }

    Log.Information("Application built successfully");

    app.UseDefaultFiles();
    app.MapStaticAssets();


    // Configure the HTTP request pipeline.
    Log.Information("Configuring HTTP request pipeline...");

    if (app.Environment.IsDevelopment())
    {
        app.MapOpenApi();
        Log.Information("Development mode: OpenAPI enabled");
    }

    app.UseForwardedHeaders(new ForwardedHeadersOptions
    {
        ForwardedHeaders =
            ForwardedHeaders.XForwardedFor |
            ForwardedHeaders.XForwardedProto
    });

    // Only use HTTPS redirection in production
    if (!app.Environment.IsDevelopment())
    {
        //app.UseHsts();
        app.UseHttpsRedirection();
        Log.Information("Production mode: HTTPS redirection enabled");
    }
    else
    {
        Log.Information("Development mode: HTTPS redirection disabled");
    }

    app.UseCors("AllowReact");
    Log.Information("CORS policy 'AllowReact' configured");

    app.UseAuthentication();
    Log.Information("Authentication middleware configured");

    // Add token validation middleware after authentication
    app.UseTokenValidation();
    Log.Information("Token validation middleware configured");

    app.UseAuthorization();
    Log.Information("Authorization middleware configured");

    // Add Serilog request logging
    app.UseSerilogRequestLogging(options =>
    {
        options.MessageTemplate = "HTTP {RequestMethod} {RequestPath} responded {StatusCode} in {Elapsed:0.0000} ms";

        // Development = all requests, Production = only errors & slow requests
        options.GetLevel = (httpContext, elapsed, ex) =>
        {
            // Development: log all requests for debugging
            if (app.Environment.IsDevelopment())
                return LogEventLevel.Information;

            // Production: only log errors and slow requests
            if (ex != null || httpContext.Response.StatusCode >= 400)
                return LogEventLevel.Warning;

            if (elapsed > 1000) // Slow request (> 1 second)
                return LogEventLevel.Warning;

            return LogEventLevel.Debug; // Will not appear in production (minimum level is Information)
        };

        options.EnrichDiagnosticContext = (diagnosticContext, httpContext) =>
        {
            diagnosticContext.Set("RequestHost", httpContext.Request.Host.Value);
            diagnosticContext.Set("RequestScheme", httpContext.Request.Scheme);
            diagnosticContext.Set("UserAgent", httpContext.Request.Headers["User-Agent"].ToString());
            diagnosticContext.Set("RemoteIP", httpContext.Connection.RemoteIpAddress?.ToString());
        };
    });
    Log.Information("Request logging configured (Dev: all requests, Prod: errors & slow requests only)");

    app.MapControllers();
    Log.Information("Controllers mapped");


    app.MapFallbackToFile("/index.html");
    Log.Information("Fallback route configured");

    Log.Information("=== JC.Server Application Started Successfully ===");
    Log.Information("Environment: {Environment}", app.Environment.EnvironmentName);
    Log.Information("Listening on: {Urls}", string.Join(", ", app.Urls));

    app.Run();
}
catch (Exception ex)
{
    Log.Fatal(ex, "Application start-up failed!");
    throw;
}
finally
{
    Log.Information("=== Shutting down JC.Server Application ===");
    Log.CloseAndFlush();
}
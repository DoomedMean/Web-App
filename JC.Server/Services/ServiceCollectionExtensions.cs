namespace JC.Server.Services
{
    public static class ServiceCollectionExtensions
    {
        public static IServiceCollection AddModuleServices(this IServiceCollection services)
        {
            var assembly = typeof(ServiceCollectionExtensions).Assembly;

            var pairs = assembly.GetTypes()
                .Where(t => t.IsClass && !t.IsAbstract)
                .Select(t => new
                {
                    Impl = t,
                    Intf = t.GetInterfaces().FirstOrDefault(i => i.Name == $"I{t.Name}")
                })
                .Where(x => x.Intf != null);

            foreach (var p in pairs)
                services.AddScoped(p.Intf!, p.Impl);

            return services;
        }
    }
}

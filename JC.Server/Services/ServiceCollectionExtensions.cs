namespace JC.Server.Services
{
    public static class ServiceCollectionExtensions
    {
        public static IServiceCollection AddModuleServices(this IServiceCollection services)
        {
            var assembly = typeof(ServiceCollectionExtensions).Assembly;

            // Types that use typed HttpClient must be registered manually (via AddHttpClient<>)
            // and must be excluded here to avoid overwriting the BaseAddress configuration.
            var httpClientTypes = new HashSet<Type>
            {
                typeof(JC.Server.Modules.AskAI.OllamaService),
                typeof(JC.Server.Modules.AskAI.VectorIntentService)
            };

            var pairs = assembly.GetTypes()
                .Where(t => t.IsClass && !t.IsAbstract && !httpClientTypes.Contains(t))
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

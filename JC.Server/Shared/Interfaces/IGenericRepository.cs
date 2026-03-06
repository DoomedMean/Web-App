using JC.Server.Shared.DTOs;

namespace JC.Server.Shared.Interfaces
{
    public interface IGenericRepository<T> where T : class
    {
        Task<IEnumerable<T>> GetAllAsync();
        Task<T?> GetByIdAsync(int id);
        Task AddAsync(T entity);
        Task VoidAsync(int id, VoidRequest dto);
    }
}
namespace JC.Server.Shared.Interfaces
{
    public interface IGenericMasterRepository<T> where T : class
    {
        Task<IEnumerable<T>> GetAllAsync(bool isMasterPage = false);
        Task<T?> GetByIdAsync(int id);
        Task AddAsync(T entity);
        Task UpdateAsync(T entity);
        Task DeleteAsync(T entity);
    }
}

using JC.Server.Shared.Interfaces;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Storage;

namespace JC.Server.Data
{
    public class UnitOfWork : IUnitOfWork
    {
        private readonly AppDbContext _context;
        private IDbContextTransaction? _currentTransaction;

        public UnitOfWork(AppDbContext context)
        {
            _context = context;
        }

        public async Task<IDbContextTransaction> BeginTransactionAsync()
        {
            _currentTransaction = await _context.Database.BeginTransactionAsync();
            return _currentTransaction;
        }

        public async Task CommitTransactionAsync()
        {
            try
            {
                if (_currentTransaction != null)
                {
                    await _currentTransaction.CommitAsync();
                }
            }
            finally
            {
                if (_currentTransaction != null)
                {
                    await _currentTransaction.DisposeAsync();
                    _currentTransaction = null;
                }
            }
        }

        public async Task RollbackTransactionAsync()
        {
            try
            {
                if (_currentTransaction != null)
                {
                    await _currentTransaction.RollbackAsync();
                }
            }
            finally
            {
                if (_currentTransaction != null)
                {
                    await _currentTransaction.DisposeAsync();
                    _currentTransaction = null;
                }
            }
        }

        public async Task<int> SaveChangesAsync()
        {
            return await _context.SaveChangesAsync();
        }

        public IExecutionStrategy CreateExecutionStrategy()
        {
            return _context.Database.CreateExecutionStrategy();
        }

        public async Task ExecuteInTransactionAsync(Func<Task> operation)
        {
            var strategy = CreateExecutionStrategy();
            await strategy.ExecuteAsync<object?, bool>(
                state: null,
                operation: async (context, state, ct) =>
                {
                    using (var transaction = await BeginTransactionAsync())
                    {
                        try
                        {
                            await operation();
                            await CommitTransactionAsync();
                            return true;
                        }
                        catch
                        {
                            await RollbackTransactionAsync();
                            throw;
                        }
                    }
                },
                verifySucceeded: null,
                cancellationToken: CancellationToken.None
            );
        }

        public void Dispose()
        {
            _currentTransaction?.Dispose();
        }
    }
}

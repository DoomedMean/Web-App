using JC.Server.Data;
using JC.Server.Models;
using Microsoft.EntityFrameworkCore;

namespace JC.Server.Modules.Auths
{
    public class AuthRepository : IAuthRepository
    {
        protected readonly AppDbContext _context;
        public AuthRepository(AppDbContext context)
        {
            _context = context;
        }

        //public async Task<IEnumerable<User?>> GetAllAsync()
        //{
        //    var users = await _context.Users
        //        .Include(u => u.Role)
        //        .ToListAsync();
        //    return users;
        //}
        //public async Task<User?> GetByIdAsync(int id)
        //{
        //    var user = await _context.Users
        //        .Include(u => u.Role)
        //        .FirstOrDefaultAsync(u => u.UserID == id);
        //    return user;
        //}

        //public async Task AddAsync(User entity)
        //{
        //    await _context.Users.AddAsync(entity);
        //    await _context.SaveChangesAsync();
        //}

        //public async Task DeleteAsync(int id)
        //{
        //    var user = await _context.Users.FindAsync(id);
        //    if (user != null)
        //    {
        //        _context.Users.Remove(user);
        //        await _context.SaveChangesAsync();
        //    }
        //}

        //public async Task UpdateAsync(User entity)
        //{
        //    _context.Users.Update(entity);
        //    await _context.SaveChangesAsync();
        //}

        public async Task<User?> GetByNameAsync(string UserName)
        {
            var user = await _context.Users
                .Include(u => u.Role)
                .FirstOrDefaultAsync(u => u.UserName == UserName);
            return user;
        }
    }
}

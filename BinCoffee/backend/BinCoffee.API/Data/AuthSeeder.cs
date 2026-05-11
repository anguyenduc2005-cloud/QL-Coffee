using BinCoffee.API.Helpers;
using BinCoffee.API.Models;
using Microsoft.EntityFrameworkCore;

namespace BinCoffee.API.Data
{
    public static class AuthSeeder
    {
        public static async Task SeedAsync(AppDbContext context)
        {
            if (await context.Users.AnyAsync())
                return;

            var users = new List<User>
            {
                new User
                {
                    Username = "admin",
                    PasswordHash = PasswordHelper.HashPassword("admin123"),
                    FullName = "Administrator",
                    Email = "admin@bincoffee.com",
                    PhoneNumber = "0900000001",
                    Role = "admin",
                    Status = "active",
                    CreatedAt = DateTime.Now
                },
                new User
                {
                    Username = "manager",
                    PasswordHash = PasswordHelper.HashPassword("manager123"),
                    FullName = "Store Manager",
                    Email = "manager@bincoffee.com",
                    PhoneNumber = "0900000002",
                    Role = "manager",
                    Status = "active",
                    CreatedAt = DateTime.Now
                },
                new User
                {
                    Username = "staff",
                    PasswordHash = PasswordHelper.HashPassword("staff123"),
                    FullName = "Staff User",
                    Email = "staff@bincoffee.com",
                    PhoneNumber = "0900000003",
                    Role = "staff",
                    Status = "active",
                    CreatedAt = DateTime.Now
                }
            };

            context.Users.AddRange(users);
            await context.SaveChangesAsync();
        }
    }
}
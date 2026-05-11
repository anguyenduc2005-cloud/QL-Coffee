using BinCoffee.API.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace BinCoffee.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize(Roles = "admin")]
    public class UserController : ControllerBase
    {
        private readonly AppDbContext _context;

        public UserController(AppDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var users = await _context.Users
                .OrderBy(x => x.UserId)
                .ToListAsync();

            return Ok(users);
        }

        [HttpPut("{id}/lock")]
        public async Task<IActionResult> Lock(int id)
        {
            var user = await _context.Users.FindAsync(id);
            if (user == null)
                return NotFound(new { message = "Không tìm thấy người dùng." });

            if (user.Role == "admin" && await _context.Users.CountAsync(x => x.Role == "admin" && x.Status == "active") <= 1)
                return BadRequest(new { message = "Không thể khóa admin cuối cùng đang hoạt động." });

            user.Status = "locked";
            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Khóa tài khoản thành công.",
                user
            });
        }

        [HttpPut("{id}/unlock")]
        public async Task<IActionResult> Unlock(int id)
        {
            var user = await _context.Users.FindAsync(id);
            if (user == null)
                return NotFound(new { message = "Không tìm thấy người dùng." });

            user.Status = "active";
            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Mở khóa tài khoản thành công.",
                user
            });
        }
    }
}
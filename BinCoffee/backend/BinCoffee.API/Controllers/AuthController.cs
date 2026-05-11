using BinCoffee.API.Data;
using BinCoffee.API.DTOs;
using BinCoffee.API.Helpers;
using BinCoffee.API.Models;
using BinCoffee.API.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace BinCoffee.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly JwtTokenService _jwtTokenService;

        public AuthController(AppDbContext context, JwtTokenService jwtTokenService)
        {
            _context = context;
            _jwtTokenService = jwtTokenService;
        }

        [HttpPost("login")]
        [AllowAnonymous]
        public async Task<IActionResult> Login([FromBody] LoginRequest request)
        {
            if (string.IsNullOrWhiteSpace(request.Username) || string.IsNullOrWhiteSpace(request.Password))
                return BadRequest(new { message = "Tên đăng nhập và mật khẩu không được để trống." });

            var user = await _context.Users
                .FirstOrDefaultAsync(x => x.Username.ToLower() == request.Username.Trim().ToLower());

            if (user == null)
                return Unauthorized(new { message = "Sai tên đăng nhập hoặc mật khẩu." });

            if (user.Status == "locked")
                return Unauthorized(new { message = "Tài khoản đã bị khóa." });

            var isValidPassword = PasswordHelper.VerifyPassword(request.Password, user.PasswordHash);
            if (!isValidPassword)
                return Unauthorized(new { message = "Sai tên đăng nhập hoặc mật khẩu." });

            user.LastLoginAt = DateTime.Now;
            await _context.SaveChangesAsync();

            var token = _jwtTokenService.GenerateToken(user);

            return Ok(new AuthResponse
            {
                UserId = user.UserId,
                Username = user.Username,
                FullName = user.FullName,
                Role = user.Role,
                Token = token
            });
        }

        [HttpPost("register")]
        [Authorize(Roles = "admin")]
        public async Task<IActionResult> Register([FromBody] RegisterRequest request)
        {
            if (string.IsNullOrWhiteSpace(request.Username))
                return BadRequest(new { message = "Tên đăng nhập không được để trống." });

            if (string.IsNullOrWhiteSpace(request.Password) || request.Password.Length < 6)
                return BadRequest(new { message = "Mật khẩu phải có ít nhất 6 ký tự." });

            if (string.IsNullOrWhiteSpace(request.FullName))
                return BadRequest(new { message = "Họ tên không được để trống." });

            var normalizedUsername = request.Username.Trim().ToLower();
            var existed = await _context.Users.AnyAsync(x => x.Username.ToLower() == normalizedUsername);
            if (existed)
                return BadRequest(new { message = "Tên đăng nhập đã tồn tại." });

            var validRoles = new[] { "admin", "manager", "staff" };
            var role = string.IsNullOrWhiteSpace(request.Role) ? "staff" : request.Role.Trim().ToLower();

            if (!validRoles.Contains(role))
                return BadRequest(new { message = "Vai trò không hợp lệ." });

            var user = new User
            {
                Username = request.Username.Trim(),
                PasswordHash = PasswordHelper.HashPassword(request.Password),
                FullName = request.FullName.Trim(),
                Email = string.IsNullOrWhiteSpace(request.Email) ? null : request.Email.Trim(),
                PhoneNumber = string.IsNullOrWhiteSpace(request.PhoneNumber) ? null : request.PhoneNumber.Trim(),
                Role = role,
                Status = "active",
                CreatedAt = DateTime.Now
            };

            _context.Users.Add(user);
            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Tạo tài khoản thành công.",
                user = new
                {
                    user.UserId,
                    user.Username,
                    user.FullName,
                    user.Email,
                    user.PhoneNumber,
                    user.Role,
                    user.Status
                }
            });
        }

        [HttpPut("change-password")]
        [Authorize]
        public async Task<IActionResult> ChangePassword([FromBody] ChangePasswordRequest request)
        {
            if (string.IsNullOrWhiteSpace(request.Username))
                return BadRequest(new { message = "Tên đăng nhập không được để trống." });

            if (string.IsNullOrWhiteSpace(request.CurrentPassword))
                return BadRequest(new { message = "Mật khẩu hiện tại không được để trống." });

            if (string.IsNullOrWhiteSpace(request.NewPassword))
                return BadRequest(new { message = "Mật khẩu mới không được để trống." });

            if (request.NewPassword.Length < 6)
                return BadRequest(new { message = "Mật khẩu mới phải có ít nhất 6 ký tự." });

            var user = await _context.Users.FirstOrDefaultAsync(x => x.Username == request.Username);

            if (user == null)
                return NotFound(new { message = "Không tìm thấy tài khoản." });

            if (user.Status == "locked")
                return BadRequest(new { message = "Tài khoản đang bị khóa, không thể đổi mật khẩu." });

            var isValidCurrentPassword = PasswordHelper.VerifyPassword(request.CurrentPassword, user.PasswordHash);
            if (!isValidCurrentPassword)
                return BadRequest(new { message = "Mật khẩu hiện tại không đúng." });

            user.PasswordHash = PasswordHelper.HashPassword(request.NewPassword);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Đổi mật khẩu thành công." });
        }

        [HttpPut("reset-password")]
        [AllowAnonymous]
        public async Task<IActionResult> ResetPassword([FromBody] ResetPasswordRequest request)
        {
            if (string.IsNullOrWhiteSpace(request.Username))
                return BadRequest(new { message = "Tên đăng nhập không được để trống." });

            if (string.IsNullOrWhiteSpace(request.NewPassword) || request.NewPassword.Length < 6)
                return BadRequest(new { message = "Mật khẩu mới phải có ít nhất 6 ký tự." });

            var user = await _context.Users
                .FirstOrDefaultAsync(x => x.Username.ToLower() == request.Username.Trim().ToLower());

            if (user == null)
                return NotFound(new { message = "Tên đăng nhập không tồn tại." });

            if (user.Status == "locked")
                return BadRequest(new { message = "Tài khoản đang bị khóa, không thể đặt lại mật khẩu." });

            user.PasswordHash = PasswordHelper.HashPassword(request.NewPassword.Trim());
            await _context.SaveChangesAsync();

            return Ok(new { message = "Đặt lại mật khẩu thành công." });
        }
    }
}
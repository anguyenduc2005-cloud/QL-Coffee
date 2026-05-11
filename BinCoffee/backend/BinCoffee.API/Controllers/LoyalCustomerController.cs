using BinCoffee.API.Data;
using BinCoffee.API.DTOs;
using BinCoffee.API.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace BinCoffee.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class LoyalCustomerController : ControllerBase
    {
        private readonly AppDbContext _context;

        public LoyalCustomerController(AppDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll([FromQuery] string? keyword = null)
        {
            var query = _context.LoyalCustomers.AsQueryable();

            if (!string.IsNullOrWhiteSpace(keyword))
            {
                var k = keyword.Trim().ToLower();
                query = query.Where(x =>
                    x.CustomerCode.ToLower().Contains(k) ||
                    x.FullName.ToLower().Contains(k) ||
                    x.PhoneNumber.ToLower().Contains(k));
            }

            var customers = await query
                .OrderBy(x => x.CustomerCode)
                .ToListAsync();

            return Ok(customers);
        }

        [HttpGet("summary")]
        public async Task<IActionResult> GetSummary()
        {
            var customers = await _context.LoyalCustomers.ToListAsync();

            var result = new LoyalCustomerSummaryResponse
            {
                TotalCustomers = customers.Count,
                TotalRewardPoints = customers.Sum(x => x.RewardPoints),
                TotalRevenue = customers.Sum(x => x.TotalSpent)
            };

            return Ok(result);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var customer = await _context.LoyalCustomers
                .FirstOrDefaultAsync(x => x.LoyalCustomerId == id);

            if (customer == null)
                return NotFound(new { message = "Không tìm thấy khách hàng." });

            return Ok(customer);
        }

        [HttpPost]
        [Authorize(Roles = "admin,manager")]
        public async Task<IActionResult> Create([FromBody] CreateLoyalCustomerRequest request)
        {
            if (string.IsNullOrWhiteSpace(request.FullName))
                return BadRequest(new { message = "Tên khách hàng không được để trống." });

            if (string.IsNullOrWhiteSpace(request.PhoneNumber))
                return BadRequest(new { message = "Số điện thoại không được để trống." });

            var normalizedPhone = request.PhoneNumber.Trim();

            var existedPhone = await _context.LoyalCustomers
                .AnyAsync(x => x.PhoneNumber == normalizedPhone);

            if (existedPhone)
                return BadRequest(new { message = "Số điện thoại đã tồn tại." });

            var nextId = await _context.LoyalCustomers.CountAsync() + 1;
            var customerCode = $"KH{nextId:D3}";

            while (await _context.LoyalCustomers.AnyAsync(x => x.CustomerCode == customerCode))
            {
                nextId++;
                customerCode = $"KH{nextId:D3}";
            }

            var customer = new LoyalCustomer
            {
                CustomerCode = customerCode,
                FullName = request.FullName.Trim(),
                PhoneNumber = normalizedPhone,
                Email = string.IsNullOrWhiteSpace(request.Email) ? null : request.Email.Trim(),
                RewardPoints = request.RewardPoints,
                TotalOrders = request.TotalOrders,
                TotalSpent = request.TotalSpent,
                Tier = ResolveTier(request.RewardPoints, request.TotalSpent),
                IsActive = request.IsActive,
                CreatedAt = DateTime.Now
            };

            _context.LoyalCustomers.Add(customer);
            await _context.SaveChangesAsync();

            return Ok(customer);
        }

        [HttpPut("{id}")]
        [Authorize(Roles = "admin,manager")]
        public async Task<IActionResult> Update(int id, [FromBody] UpdateLoyalCustomerRequest request)
        {
            var customer = await _context.LoyalCustomers.FindAsync(id);
            if (customer == null)
                return NotFound(new { message = "Không tìm thấy khách hàng." });

            if (string.IsNullOrWhiteSpace(request.FullName))
                return BadRequest(new { message = "Tên khách hàng không được để trống." });

            if (string.IsNullOrWhiteSpace(request.PhoneNumber))
                return BadRequest(new { message = "Số điện thoại không được để trống." });

            var normalizedPhone = request.PhoneNumber.Trim();

            var duplicatedPhone = await _context.LoyalCustomers.AnyAsync(x =>
                x.LoyalCustomerId != id &&
                x.PhoneNumber == normalizedPhone);

            if (duplicatedPhone)
                return BadRequest(new { message = "Số điện thoại đã tồn tại." });

            customer.FullName = request.FullName.Trim();
            customer.PhoneNumber = normalizedPhone;
            customer.Email = string.IsNullOrWhiteSpace(request.Email) ? null : request.Email.Trim();
            customer.RewardPoints = request.RewardPoints;
            customer.TotalOrders = request.TotalOrders;
            customer.TotalSpent = request.TotalSpent;
            customer.Tier = ResolveTier(request.RewardPoints, request.TotalSpent);
            customer.IsActive = request.IsActive;
            customer.UpdatedAt = DateTime.Now;

            await _context.SaveChangesAsync();
            return Ok(customer);
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "admin")]
        public async Task<IActionResult> Delete(int id)
        {
            var customer = await _context.LoyalCustomers.FindAsync(id);
            if (customer == null)
                return NotFound(new { message = "Không tìm thấy khách hàng." });

            _context.LoyalCustomers.Remove(customer);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Xóa khách hàng thành công." });
        }

        private static string ResolveTier(int points, decimal totalSpent)
        {
            if (points >= 10000 || totalSpent >= 10000000) return "Bạch kim";
            if (points >= 5000 || totalSpent >= 5000000) return "Vàng";
            return "Bạc";
        }
    }
}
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
    public class PromotionController : ControllerBase
    {
        private readonly AppDbContext _context;

        public PromotionController(AppDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll(
            [FromQuery] string? keyword = null,
            [FromQuery] string? status = null,
            [FromQuery] string? type = null)
        {
            var query = _context.Promotions.AsQueryable();

            if (!string.IsNullOrWhiteSpace(keyword))
            {
                var k = keyword.Trim().ToLower();
                query = query.Where(x =>
                    x.Code.ToLower().Contains(k) ||
                    x.Title.ToLower().Contains(k) ||
                    x.Description.ToLower().Contains(k));
            }

            if (!string.IsNullOrWhiteSpace(type) && type != "all")
            {
                var t = type.Trim().ToLower();
                query = query.Where(x => x.PromotionType.ToLower() == t);
            }

            var data = await query
                .OrderByDescending(x => x.CreatedAt)
                .ToListAsync();

            if (!string.IsNullOrWhiteSpace(status) && status != "all")
            {
                var now = DateTime.Now;

                data = status.Trim().ToLower() switch
                {
                    "active" => data.Where(x => x.IsActive && x.StartDate <= now && x.EndDate >= now).ToList(),
                    "expired" => data.Where(x => x.EndDate < now).ToList(),
                    _ => data
                };
            }

            return Ok(data);
        }

        [HttpGet("summary")]
        public async Task<IActionResult> GetSummary()
        {
            var now = DateTime.Now;
            var promotions = await _context.Promotions.ToListAsync();
            var usages = await _context.PromotionUsages.ToListAsync();

            var result = new PromotionSummaryResponse
            {
                TotalPromotions = promotions.Count,
                ActivePromotions = promotions.Count(x => x.IsActive && x.StartDate <= now && x.EndDate >= now),
                TotalUsage = usages.Count,
                TotalDiscountAmount = usages.Sum(x => x.DiscountApplied)
            };

            return Ok(result);
        }

        [HttpGet("applicable/{orderId}")]
        [Authorize(Roles = "admin,manager,staff")]
        public async Task<IActionResult> GetApplicablePromotions(int orderId)
        {
            var order = await _context.Orders
                .Include(x => x.OrderItems!)
                    .ThenInclude(oi => oi.MenuItem)
                .FirstOrDefaultAsync(x => x.OrderId == orderId);

            if (order == null)
                return NotFound(new { message = "Không tìm thấy đơn hàng." });

            var now = DateTime.Now;

            var promotions = await _context.Promotions
                .Where(x =>
                    x.IsActive &&
                    x.StartDate <= now &&
                    x.EndDate >= now &&
                    (x.UsageLimit <= 0 || x.UsageCount < x.UsageLimit))
                .OrderByDescending(x => x.CreatedAt)
                .ToListAsync();

            var applicable = promotions
                .Where(x => order.TotalAmount >= x.MinOrderValue)
                .Select(x => new
                {
                    x.PromotionId,
                    x.Code,
                    x.Title,
                    x.Description,
                    x.PromotionType,
                    x.DiscountValue,
                    x.MinOrderValue,
                    x.MaxDiscountValue,
                    x.BuyQuantity,
                    x.FreeQuantity,
                    x.StartDate,
                    x.EndDate,
                    x.UsageLimit,
                    x.UsageCount,
                    x.IsActive,
                    EstimatedDiscount = EstimateDiscount(x, order.TotalAmount),
                    FinalAmount = Math.Max(0, order.TotalAmount - EstimateDiscount(x, order.TotalAmount))
                })
                .OrderByDescending(x => x.EstimatedDiscount)
                .ThenBy(x => x.Code)
                .ToList();

            return Ok(applicable);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var promotion = await _context.Promotions
                .Include(x => x.Usages!)
                .FirstOrDefaultAsync(x => x.PromotionId == id);

            if (promotion == null)
                return NotFound(new { message = "Không tìm thấy khuyến mãi." });

            return Ok(promotion);
        }

        [HttpPost]
        [Authorize(Roles = "admin,manager")]
        public async Task<IActionResult> Create([FromBody] CreatePromotionRequest request)
        {
            if (string.IsNullOrWhiteSpace(request.Code))
                return BadRequest(new { message = "Mã khuyến mãi không được để trống." });

            if (string.IsNullOrWhiteSpace(request.Title))
                return BadRequest(new { message = "Tiêu đề khuyến mãi không được để trống." });

            if (await _context.Promotions.AnyAsync(x => x.Code.ToLower() == request.Code.Trim().ToLower()))
                return BadRequest(new { message = "Mã khuyến mãi đã tồn tại." });

            var promotion = new Promotion
            {
                Code = request.Code.Trim(),
                Title = request.Title.Trim(),
                Description = request.Description?.Trim() ?? "",
                PromotionType = NormalizeType(request.PromotionType),
                DiscountValue = request.DiscountValue,
                MinOrderValue = request.MinOrderValue,
                MaxDiscountValue = request.MaxDiscountValue,
                BuyQuantity = request.BuyQuantity,
                FreeQuantity = request.FreeQuantity,
                StartDate = request.StartDate,
                EndDate = request.EndDate,
                UsageLimit = request.UsageLimit,
                UsageCount = 0,
                IsActive = request.IsActive,
                CreatedAt = DateTime.Now
            };

            _context.Promotions.Add(promotion);
            await _context.SaveChangesAsync();

            return Ok(promotion);
        }

        [HttpPut("{id}")]
        [Authorize(Roles = "admin,manager")]
        public async Task<IActionResult> Update(int id, [FromBody] UpdatePromotionRequest request)
        {
            var promotion = await _context.Promotions.FindAsync(id);
            if (promotion == null)
                return NotFound(new { message = "Không tìm thấy khuyến mãi." });

            var duplicated = await _context.Promotions.AnyAsync(x =>
                x.PromotionId != id &&
                x.Code.ToLower() == request.Code.Trim().ToLower());

            if (duplicated)
                return BadRequest(new { message = "Mã khuyến mãi đã tồn tại." });

            promotion.Code = request.Code.Trim();
            promotion.Title = request.Title.Trim();
            promotion.Description = request.Description?.Trim() ?? "";
            promotion.PromotionType = NormalizeType(request.PromotionType);
            promotion.DiscountValue = request.DiscountValue;
            promotion.MinOrderValue = request.MinOrderValue;
            promotion.MaxDiscountValue = request.MaxDiscountValue;
            promotion.BuyQuantity = request.BuyQuantity;
            promotion.FreeQuantity = request.FreeQuantity;
            promotion.StartDate = request.StartDate;
            promotion.EndDate = request.EndDate;
            promotion.UsageLimit = request.UsageLimit;
            promotion.IsActive = request.IsActive;
            promotion.UpdatedAt = DateTime.Now;

            await _context.SaveChangesAsync();
            return Ok(promotion);
        }

        [HttpPut("{id}/toggle")]
        [Authorize(Roles = "admin,manager")]
        public async Task<IActionResult> Toggle(int id, [FromBody] TogglePromotionRequest request)
        {
            var promotion = await _context.Promotions.FindAsync(id);
            if (promotion == null)
                return NotFound(new { message = "Không tìm thấy khuyến mãi." });

            promotion.IsActive = request.IsActive;
            promotion.UpdatedAt = DateTime.Now;

            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Cập nhật trạng thái khuyến mãi thành công.",
                promotion
            });
        }

        [HttpGet("{id}/usages")]
        public async Task<IActionResult> GetUsages(int id)
        {
            var existed = await _context.Promotions.AnyAsync(x => x.PromotionId == id);
            if (!existed)
                return NotFound(new { message = "Không tìm thấy khuyến mãi." });

            var usages = await _context.PromotionUsages
                .Where(x => x.PromotionId == id)
                .OrderByDescending(x => x.UsedAt)
                .ToListAsync();

            return Ok(usages);
        }

        [HttpPost("{id}/use")]
        [Authorize(Roles = "admin,manager,staff")]
        public async Task<IActionResult> UsePromotion(int id, [FromBody] UsePromotionRequest request)
        {
            var promotion = await _context.Promotions.FindAsync(id);
            if (promotion == null)
                return NotFound(new { message = "Không tìm thấy khuyến mãi." });

            var now = DateTime.Now;

            if (!promotion.IsActive || promotion.StartDate > now || promotion.EndDate < now)
                return BadRequest(new { message = "Khuyến mãi hiện không khả dụng." });

            if (promotion.UsageLimit > 0 && promotion.UsageCount >= promotion.UsageLimit)
                return BadRequest(new { message = "Khuyến mãi đã hết lượt sử dụng." });

            var usage = new PromotionUsage
            {
                PromotionId = id,
                OrderId = request.OrderId,
                DiscountApplied = request.DiscountApplied,
                CustomerName = request.CustomerName?.Trim() ?? "",
                UsedAt = DateTime.Now
            };

            promotion.UsageCount += 1;
            promotion.UpdatedAt = DateTime.Now;

            _context.PromotionUsages.Add(usage);
            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Ghi nhận sử dụng khuyến mãi thành công.",
                usage,
                promotion
            });
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "admin")]
        public async Task<IActionResult> Delete(int id)
        {
            var promotion = await _context.Promotions.FindAsync(id);
            if (promotion == null)
                return NotFound(new { message = "Không tìm thấy khuyến mãi." });

            _context.Promotions.Remove(promotion);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Xóa khuyến mãi thành công." });
        }

        private static decimal EstimateDiscount(Promotion promotion, decimal orderTotal)
        {
            if (orderTotal <= 0) return 0;
            if (orderTotal < promotion.MinOrderValue) return 0;

            var type = promotion.PromotionType.Trim().ToLower();

            if (type == "percent")
            {
                var discount = orderTotal * promotion.DiscountValue / 100m;

                if (promotion.MaxDiscountValue > 0)
                    discount = Math.Min(discount, promotion.MaxDiscountValue);

                return Math.Max(0, discount);
            }

            if (type == "amount" || type == "voucher")
            {
                return Math.Max(0, Math.Min(orderTotal, promotion.DiscountValue));
            }

            return 0;
        }

        private static string NormalizeType(string? type)
        {
            var value = string.IsNullOrWhiteSpace(type) ? "percent" : type.Trim().ToLower();

            return value switch
            {
                "percent" => "percent",
                "amount" => "amount",
                "buy_x_get_y" => "buy_x_get_y",
                "voucher" => "voucher",
                _ => "percent"
            };
        }
    }

    public class UsePromotionRequest
    {
        public int? OrderId { get; set; }
        public decimal DiscountApplied { get; set; }
        public string CustomerName { get; set; } = string.Empty;
    }
}
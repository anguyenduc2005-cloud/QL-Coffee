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
    public class InvoiceController : ControllerBase
    {
        private readonly AppDbContext _context;

        public InvoiceController(AppDbContext context)
        {
            _context = context;
        }

        // Hỗ trợ frontend đang gọi: POST /api/Invoice/create?orderId=28
        [HttpPost("create")]
        [Authorize(Roles = "admin,manager,staff")]
        public async Task<IActionResult> CreateInvoice([FromQuery] int orderId)
        {
            return await CreateInvoiceInternal(orderId);
        }

        // Giữ lại route cũ: POST /api/Invoice/28
        [HttpPost("{orderId:int}")]
        [Authorize(Roles = "admin,manager,staff")]
        public async Task<IActionResult> CreateInvoiceByOrderId(int orderId)
        {
            return await CreateInvoiceInternal(orderId);
        }

        private async Task<IActionResult> CreateInvoiceInternal(int orderId)
        {
            var order = await _context.Orders
                .Include(x => x.OrderItems)
                .Include(x => x.Table)
                .Include(x => x.Invoice)
                .FirstOrDefaultAsync(x => x.OrderId == orderId);

            if (order == null)
                return NotFound(new { message = "Không tìm thấy đơn hàng." });

            if (order.Invoice != null)
                return BadRequest(new { message = "Đơn hàng này đã có hóa đơn." });

            if (order.OrderItems == null || order.OrderItems.Count == 0)
                return BadRequest(new { message = "Đơn hàng chưa có món nào." });

            if (order.TotalAmount <= 0)
                return BadRequest(new { message = "Tổng tiền đơn hàng không hợp lệ." });

            var invoice = new Invoice
            {
                OrderId = order.OrderId,
                CreatedAt = DateTime.Now,
                TotalAmount = order.TotalAmount,
                Status = "unpaid",
                PaymentMethod = "cash"
            };

            _context.Invoices.Add(invoice);

            order.Status = "waiting_payment";

            await _context.SaveChangesAsync();

            var createdInvoice = await GetInvoiceQuery()
                .FirstAsync(x => x.InvoiceId == invoice.InvoiceId);

            return Ok(createdInvoice);
        }

        [HttpPut("{invoiceId:int}/pay")]
        [Authorize(Roles = "admin,manager,staff")]
        public async Task<IActionResult> PayInvoice(int invoiceId, [FromBody] PayInvoiceRequest? request)
        {
            var invoice = await _context.Invoices
                .Include(x => x.Order!)
                    .ThenInclude(o => o.Table)
                .FirstOrDefaultAsync(x => x.InvoiceId == invoiceId);

            if (invoice == null)
                return NotFound(new { message = "Không tìm thấy hóa đơn." });

            if (string.Equals(invoice.Status, "paid", StringComparison.OrdinalIgnoreCase))
                return BadRequest(new { message = "Hóa đơn đã được thanh toán trước đó." });

            var paymentMethod = "cash";

            if (!string.IsNullOrWhiteSpace(request?.PaymentMethod))
            {
                paymentMethod = request.PaymentMethod.Trim().ToLower();
            }

            var originalAmount = invoice.TotalAmount;
            decimal discountAmount = 0;
            Promotion? appliedPromotion = null;

            if (request?.PromotionId != null)
            {
                appliedPromotion = await _context.Promotions
                    .FirstOrDefaultAsync(x => x.PromotionId == request.PromotionId.Value);

                if (appliedPromotion == null)
                    return BadRequest(new { message = "Không tìm thấy voucher đã chọn." });

                var now = DateTime.Now;

                if (!appliedPromotion.IsActive ||
                    appliedPromotion.StartDate > now ||
                    appliedPromotion.EndDate < now)
                {
                    return BadRequest(new { message = "Voucher hiện không khả dụng." });
                }

                if (appliedPromotion.UsageLimit > 0 &&
                    appliedPromotion.UsageCount >= appliedPromotion.UsageLimit)
                {
                    return BadRequest(new { message = "Voucher đã hết lượt sử dụng." });
                }

                if (originalAmount < appliedPromotion.MinOrderValue)
                {
                    return BadRequest(new { message = "Đơn hàng chưa đủ điều kiện áp dụng voucher." });
                }

                discountAmount = CalculateDiscount(appliedPromotion, originalAmount);

                if (discountAmount > 0)
                {
                    var usage = new PromotionUsage
                    {
                        PromotionId = appliedPromotion.PromotionId,
                        OrderId = invoice.OrderId,
                        DiscountApplied = discountAmount,
                        CustomerName = request?.Username?.Trim() ?? "",
                        UsedAt = DateTime.Now
                    };

                    appliedPromotion.UsageCount += 1;
                    appliedPromotion.UpdatedAt = DateTime.Now;

                    _context.PromotionUsages.Add(usage);
                }
            }

            invoice.TotalAmount = Math.Max(0, originalAmount - discountAmount);
            invoice.Status = "paid";
            invoice.PaymentMethod = paymentMethod;
            invoice.PaidAt = DateTime.Now;

            if (invoice.Order != null)
            {
                invoice.Order.Status = "paid";
                invoice.Order.ClosedAt = DateTime.Now;

                if (invoice.Order.Table != null)
                {
                    invoice.Order.Table.CurrentOrderId = null;
                    invoice.Order.Table.Status = "available";
                }
            }

            await _context.SaveChangesAsync();

            var paidInvoice = await GetInvoiceQuery()
                .FirstAsync(x => x.InvoiceId == invoiceId);

            return Ok(new
            {
                message = "Thanh toán hóa đơn thành công.",
                originalAmount,
                discountAmount,
                finalAmount = paidInvoice.TotalAmount,
                appliedPromotion = appliedPromotion == null
                    ? null
                    : new
                    {
                        appliedPromotion.PromotionId,
                        appliedPromotion.Code,
                        appliedPromotion.Title,
                        appliedPromotion.PromotionType
                    },
                invoice = paidInvoice
            });
        }

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var invoices = await GetInvoiceQuery()
                .OrderByDescending(x => x.CreatedAt)
                .ToListAsync();

            return Ok(invoices);
        }

        [HttpGet("{id:int}")]
        public async Task<IActionResult> GetById(int id)
        {
            var invoice = await GetInvoiceQuery()
                .FirstOrDefaultAsync(x => x.InvoiceId == id);

            if (invoice == null)
                return NotFound(new { message = "Không tìm thấy hóa đơn." });

            return Ok(invoice);
        }

        [HttpDelete("{id:int}")]
        [Authorize(Roles = "admin")]
        public async Task<IActionResult> Delete(int id)
        {
            var invoice = await _context.Invoices
                .Include(x => x.Order)
                .FirstOrDefaultAsync(x => x.InvoiceId == id);

            if (invoice == null)
                return NotFound(new { message = "Không tìm thấy hóa đơn." });

            if (string.Equals(invoice.Status, "paid", StringComparison.OrdinalIgnoreCase))
                return BadRequest(new { message = "Không thể xóa hóa đơn đã thanh toán." });

            if (invoice.Order != null)
            {
                invoice.Order.Status = "open";
            }

            _context.Invoices.Remove(invoice);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Xóa hóa đơn thành công." });
        }

        private IQueryable<Invoice> GetInvoiceQuery()
        {
            return _context.Invoices
                .Include(x => x.Order!)
                    .ThenInclude(o => o.Table)
                .Include(x => x.Order!)
                    .ThenInclude(o => o.OrderItems!)
                        .ThenInclude(oi => oi.MenuItem);
        }

        private static decimal CalculateDiscount(Promotion promotion, decimal totalAmount)
        {
            var type = promotion.PromotionType.Trim().ToLower();

            if (type == "percent")
            {
                var discount = totalAmount * promotion.DiscountValue / 100m;

                if (promotion.MaxDiscountValue > 0)
                    discount = Math.Min(discount, promotion.MaxDiscountValue);

                return Math.Max(0, discount);
            }

            if (type == "amount" || type == "voucher")
            {
                return Math.Max(0, Math.Min(totalAmount, promotion.DiscountValue));
            }

            return 0;
        }
    }
}
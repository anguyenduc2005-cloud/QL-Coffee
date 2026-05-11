using BinCoffee.API.Data;
using BinCoffee.API.DTOs;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace BinCoffee.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class DashboardController : ControllerBase
    {
        private readonly AppDbContext _context;

        public DashboardController(AppDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<IActionResult> GetDashboard()
        {
            var today = DateTime.Today;
            var sevenDaysAgo = today.AddDays(-6);

            var totalTables = await _context.Tables.CountAsync();
            var availableTables = await _context.Tables.CountAsync(x => x.Status == "available");
            var occupiedTables = await _context.Tables.CountAsync(x => x.Status == "occupied");
            var reservedTables = await _context.Tables.CountAsync(x => x.Status == "reserved");

            var totalOrdersToday = await _context.Orders.CountAsync(x => x.CreatedAt.Date == today);
            var totalInvoicesToday = await _context.Invoices.CountAsync(x => x.CreatedAt.Date == today);
            var revenueToday = await _context.Invoices
                .Where(x => x.Status == "paid" && x.PaidAt.HasValue && x.PaidAt.Value.Date == today)
                .SumAsync(x => (decimal?)x.TotalAmount) ?? 0;

            var invoices = await _context.Invoices
                .Where(x => x.Status == "paid" && x.PaidAt.HasValue && x.PaidAt.Value.Date >= sevenDaysAgo)
                .ToListAsync();

            var revenueLast7Days = Enumerable.Range(0, 7)
                .Select(offset =>
                {
                    var date = sevenDaysAgo.AddDays(offset);
                    return new RevenuePointDto
                    {
                        Label = date.ToString("dd/MM"),
                        Revenue = invoices
                            .Where(x => x.PaidAt!.Value.Date == date)
                            .Sum(x => x.TotalAmount)
                    };
                })
                .ToList();

            var topSellingItems = await _context.OrderItems
                .Include(x => x.MenuItem)
                .GroupBy(x => new { x.MenuItemId, ItemName = x.MenuItem != null ? x.MenuItem.ItemName : "Không rõ" })
                .Select(g => new TopSellingItemDto
                {
                    MenuItemId = g.Key.MenuItemId,
                    ItemName = g.Key.ItemName,
                    QuantitySold = g.Sum(x => x.Quantity),
                    Revenue = g.Sum(x => x.LineTotal)
                })
                .OrderByDescending(x => x.QuantitySold)
                .Take(5)
                .ToListAsync();

            var recentInvoices = await _context.Invoices
                .Include(x => x.Order!)
                    .ThenInclude(o => o.Table)
                .OrderByDescending(x => x.CreatedAt)
                .Take(5)
                .ToListAsync();

            var recentActivities = recentInvoices
                .Select(x => new RecentActivityDto
                {
                    Activity = $"Hóa đơn #{x.InvoiceId}",
                    TableName = x.Order?.Table?.TableName ?? "Không rõ",
                    Time = x.CreatedAt.ToString("HH:mm"),
                    Status = x.Status == "paid" ? "Đã thanh toán" : "Chờ thanh toán"
                })
                .ToList();

            var result = new DashboardResponse
            {
                TotalTables = totalTables,
                AvailableTables = availableTables,
                OccupiedTables = occupiedTables,
                ReservedTables = reservedTables,
                TotalOrdersToday = totalOrdersToday,
                TotalInvoicesToday = totalInvoicesToday,
                RevenueToday = revenueToday,
                RevenueLast7Days = revenueLast7Days,
                TopSellingItems = topSellingItems,
                RecentActivities = recentActivities
            };

            return Ok(result);
        }
    }
}
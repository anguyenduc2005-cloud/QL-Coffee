using System.Security.Claims;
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
    public class ShiftReportController : ControllerBase
    {
        private readonly AppDbContext _context;

        public ShiftReportController(AppDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        [Authorize(Roles = "admin,manager,staff")]
        public async Task<IActionResult> GetAll(
            [FromQuery] bool mine = false,
            [FromQuery] string? shiftName = null,
            [FromQuery] string? username = null,
            [FromQuery] DateTime? fromDate = null,
            [FromQuery] DateTime? toDate = null)
        {
            var currentUsername = GetCurrentUsername();
            var currentRole = GetCurrentRole();

            var query = _context.ShiftReports.AsQueryable();

            if (currentRole == "staff")
            {
                query = query.Where(x => x.StaffUsername == currentUsername);
            }
            else if (mine)
            {
                query = query.Where(x => x.StaffUsername == currentUsername);
            }
            else if (!string.IsNullOrWhiteSpace(username))
            {
                query = query.Where(x => x.StaffUsername == username.Trim());
            }

            if (!string.IsNullOrWhiteSpace(shiftName) && shiftName != "all")
            {
                var shift = shiftName.Trim().ToLower();
                query = query.Where(x => x.ShiftName.ToLower() == shift);
            }

            if (fromDate.HasValue)
            {
                var from = fromDate.Value.Date;
                query = query.Where(x => x.ReportDate.Date >= from);
            }

            if (toDate.HasValue)
            {
                var to = toDate.Value.Date;
                query = query.Where(x => x.ReportDate.Date <= to);
            }

            var reports = await query
                .OrderByDescending(x => x.ReportDate)
                .ThenByDescending(x => x.CreatedAt)
                .Select(x => new
                {
                    id = x.ShiftReportId,
                    shiftReportId = x.ShiftReportId,

                    reportDate = x.ReportDate,
                    date = x.ReportDate,

                    shiftName = x.ShiftName,
                    shift = x.ShiftName,

                    createdBy = x.StaffUsername,
                    employeeName = x.StaffUsername,
                    staffName = x.StaffUsername,
                    staffFullName = x.StaffFullName,

                    role = x.Role,

                    revenue = x.Revenue,
                    totalRevenue = x.Revenue,

                    orderCount = x.OrderCount,
                    orders = x.OrderCount,
                    totalOrders = x.OrderCount,

                    availableIngredients = x.AvailableIngredients,

                    lowStockItems = x.LowStockIngredients,
                    lowStock = x.LowStockIngredients,
                    lowStockIngredients = x.LowStockIngredients,

                    outOfStockItems = x.OutOfStockIngredients,
                    outOfStock = x.OutOfStockIngredients,
                    outOfStockIngredients = x.OutOfStockIngredients,

                    note = x.Notes,
                    notes = x.Notes,
                    description = x.Notes,

                    createdAt = x.CreatedAt
                })
                .ToListAsync();

            return Ok(reports);
        }

        [HttpGet("{id}")]
        [Authorize(Roles = "admin,manager,staff")]
        public async Task<IActionResult> GetById(int id)
        {
            var report = await _context.ShiftReports.FindAsync(id);

            if (report == null)
                return NotFound(new { message = "Không tìm thấy báo cáo." });

            var currentRole = GetCurrentRole();
            var currentUsername = GetCurrentUsername();

            if (currentRole == "staff" && report.StaffUsername != currentUsername)
                return Forbid();

            return Ok(new
            {
                id = report.ShiftReportId,
                shiftReportId = report.ShiftReportId,

                reportDate = report.ReportDate,
                date = report.ReportDate,

                shiftName = report.ShiftName,
                shift = report.ShiftName,

                createdBy = report.StaffUsername,
                employeeName = report.StaffUsername,
                staffName = report.StaffUsername,
                staffFullName = report.StaffFullName,

                role = report.Role,

                revenue = report.Revenue,
                totalRevenue = report.Revenue,

                orderCount = report.OrderCount,
                orders = report.OrderCount,
                totalOrders = report.OrderCount,

                availableIngredients = report.AvailableIngredients,

                lowStockItems = report.LowStockIngredients,
                lowStock = report.LowStockIngredients,
                lowStockIngredients = report.LowStockIngredients,

                outOfStockItems = report.OutOfStockIngredients,
                outOfStock = report.OutOfStockIngredients,
                outOfStockIngredients = report.OutOfStockIngredients,

                note = report.Notes,
                notes = report.Notes,
                description = report.Notes,

                createdAt = report.CreatedAt
            });
        }

        [HttpPost]
        [Authorize(Roles = "manager,staff")]
        public async Task<IActionResult> Create([FromBody] CreateShiftReportRequest request)
        {
            if (request.ReportDate == default)
                return BadRequest(new { message = "Ngày báo cáo không hợp lệ." });

            if (string.IsNullOrWhiteSpace(request.ShiftName))
                return BadRequest(new { message = "Ca làm không được để trống." });

            var username = GetCurrentUsername();
            var role = GetCurrentRole();
            var fullName = GetCurrentFullName();

            var report = new ShiftReport
            {
                ReportDate = request.ReportDate.Date,
                ShiftName = request.ShiftName.Trim(),

                StaffUsername = username,
                StaffFullName = fullName,
                Role = role,

                Revenue = request.Revenue,
                OrderCount = request.OrderCount,

                AvailableIngredients = request.AvailableIngredients?.Trim() ?? string.Empty,
                LowStockIngredients = request.LowStockIngredients?.Trim() ?? string.Empty,
                OutOfStockIngredients = request.OutOfStockIngredients?.Trim() ?? string.Empty,
                Notes = request.Notes?.Trim() ?? string.Empty,

                CreatedAt = DateTime.Now
            };

            _context.ShiftReports.Add(report);
            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Gửi báo cáo ca thành công.",

                id = report.ShiftReportId,
                shiftReportId = report.ShiftReportId,

                reportDate = report.ReportDate,
                date = report.ReportDate,

                shiftName = report.ShiftName,
                shift = report.ShiftName,

                createdBy = report.StaffUsername,
                employeeName = report.StaffUsername,
                staffName = report.StaffUsername,
                staffFullName = report.StaffFullName,

                role = report.Role,

                revenue = report.Revenue,
                totalRevenue = report.Revenue,

                orderCount = report.OrderCount,
                orders = report.OrderCount,
                totalOrders = report.OrderCount,

                availableIngredients = report.AvailableIngredients,

                lowStockItems = report.LowStockIngredients,
                lowStock = report.LowStockIngredients,
                lowStockIngredients = report.LowStockIngredients,

                outOfStockItems = report.OutOfStockIngredients,
                outOfStock = report.OutOfStockIngredients,
                outOfStockIngredients = report.OutOfStockIngredients,

                note = report.Notes,
                notes = report.Notes,
                description = report.Notes,

                createdAt = report.CreatedAt
            });
        }

        [HttpPut("{id}")]
        [Authorize(Roles = "manager,staff")]
        public async Task<IActionResult> Update(int id, [FromBody] UpdateShiftReportRequest request)
        {
            var report = await _context.ShiftReports.FindAsync(id);

            if (report == null)
                return NotFound(new { message = "Không tìm thấy báo cáo." });

            var currentRole = GetCurrentRole();
            var currentUsername = GetCurrentUsername();

            if (currentRole == "staff" && report.StaffUsername != currentUsername)
                return Forbid();

            if (request.ReportDate == default)
                return BadRequest(new { message = "Ngày báo cáo không hợp lệ." });

            if (string.IsNullOrWhiteSpace(request.ShiftName))
                return BadRequest(new { message = "Ca làm không được để trống." });

            report.ReportDate = request.ReportDate.Date;
            report.ShiftName = request.ShiftName.Trim();
            report.Revenue = request.Revenue;
            report.OrderCount = request.OrderCount;
            report.AvailableIngredients = request.AvailableIngredients?.Trim() ?? string.Empty;
            report.LowStockIngredients = request.LowStockIngredients?.Trim() ?? string.Empty;
            report.OutOfStockIngredients = request.OutOfStockIngredients?.Trim() ?? string.Empty;
            report.Notes = request.Notes?.Trim() ?? string.Empty;

            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Cập nhật báo cáo ca thành công.",

                id = report.ShiftReportId,
                shiftReportId = report.ShiftReportId,

                reportDate = report.ReportDate,
                date = report.ReportDate,

                shiftName = report.ShiftName,
                shift = report.ShiftName,

                createdBy = report.StaffUsername,
                employeeName = report.StaffUsername,
                staffName = report.StaffUsername,
                staffFullName = report.StaffFullName,

                role = report.Role,

                revenue = report.Revenue,
                totalRevenue = report.Revenue,

                orderCount = report.OrderCount,
                orders = report.OrderCount,
                totalOrders = report.OrderCount,

                availableIngredients = report.AvailableIngredients,

                lowStockItems = report.LowStockIngredients,
                lowStock = report.LowStockIngredients,
                lowStockIngredients = report.LowStockIngredients,

                outOfStockItems = report.OutOfStockIngredients,
                outOfStock = report.OutOfStockIngredients,
                outOfStockIngredients = report.OutOfStockIngredients,

                note = report.Notes,
                notes = report.Notes,
                description = report.Notes,

                createdAt = report.CreatedAt
            });
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "admin,manager")]
        public async Task<IActionResult> Delete(int id)
        {
            var report = await _context.ShiftReports.FindAsync(id);

            if (report == null)
                return NotFound(new { message = "Không tìm thấy báo cáo." });

            _context.ShiftReports.Remove(report);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Xóa báo cáo thành công." });
        }

        [HttpGet("summary")]
        [Authorize(Roles = "admin")]
        public async Task<IActionResult> GetSummary(
            [FromQuery] DateTime? fromDate = null,
            [FromQuery] DateTime? toDate = null)
        {
            var query = _context.ShiftReports.AsQueryable();

            if (fromDate.HasValue)
            {
                var from = fromDate.Value.Date;
                query = query.Where(x => x.ReportDate.Date >= from);
            }

            if (toDate.HasValue)
            {
                var to = toDate.Value.Date;
                query = query.Where(x => x.ReportDate.Date <= to);
            }

            var reports = await query
                .OrderByDescending(x => x.ReportDate)
                .ThenByDescending(x => x.CreatedAt)
                .ToListAsync();

            var dailyRevenue = reports
                .GroupBy(x => x.ReportDate.Date)
                .OrderBy(g => g.Key)
                .Select(g => new
                {
                    date = g.Key,
                    day = g.Key,
                    revenue = g.Sum(x => x.Revenue),
                    totalRevenue = g.Sum(x => x.Revenue),
                    orders = g.Sum(x => x.OrderCount),
                    orderCount = g.Sum(x => x.OrderCount)
                })
                .ToList();

            var shortageItems = BuildIngredientStats(reports)
                .Select(x => new
                {
                    ingredientName = x.Name,
                    name = x.Name,
                    count = x.Count,
                    total = x.Count
                })
                .ToList();

            var shiftReports = reports.Select(x => new
            {
                id = x.ShiftReportId,
                shiftReportId = x.ShiftReportId,

                reportDate = x.ReportDate,
                date = x.ReportDate,

                shiftName = x.ShiftName,
                shift = x.ShiftName,

                createdBy = x.StaffUsername,
                employeeName = x.StaffUsername,
                staffName = x.StaffUsername,
                staffFullName = x.StaffFullName,

                role = x.Role,

                revenue = x.Revenue,
                totalRevenue = x.Revenue,

                orderCount = x.OrderCount,
                orders = x.OrderCount,
                totalOrders = x.OrderCount,

                availableIngredients = x.AvailableIngredients,

                lowStockItems = x.LowStockIngredients,
                lowStock = x.LowStockIngredients,
                lowStockIngredients = x.LowStockIngredients,

                outOfStockItems = x.OutOfStockIngredients,
                outOfStock = x.OutOfStockIngredients,
                outOfStockIngredients = x.OutOfStockIngredients,

                note = x.Notes,
                notes = x.Notes,
                description = x.Notes,

                createdAt = x.CreatedAt
            }).ToList();

            return Ok(new
            {
                totalReports = reports.Count,
                totalRevenue = reports.Sum(x => x.Revenue),
                totalOrders = reports.Sum(x => x.OrderCount),

                reportsWithLowStock = reports.Count(x => !string.IsNullOrWhiteSpace(x.LowStockIngredients)),
                reportsWithOutOfStock = reports.Count(x => !string.IsNullOrWhiteSpace(x.OutOfStockIngredients)),
                warningShifts = reports.Count(x =>
                    !string.IsNullOrWhiteSpace(x.LowStockIngredients) ||
                    !string.IsNullOrWhiteSpace(x.OutOfStockIngredients)),

                dailyRevenue,
                revenueByDay = dailyRevenue,
                shortageItems,
                lowStockItems = shortageItems,
                ingredientsShortage = shortageItems,
                reports = shiftReports,
                shiftReports
            });
        }

        private List<IngredientFrequencyItem> BuildIngredientStats(List<ShiftReport> reports)
        {
            return reports
                .SelectMany(x => SplitIngredients(x.LowStockIngredients))
                .Concat(reports.SelectMany(x => SplitIngredients(x.OutOfStockIngredients)))
                .GroupBy(x => x)
                .Select(g => new IngredientFrequencyItem
                {
                    Name = g.Key,
                    Count = g.Count()
                })
                .OrderByDescending(x => x.Count)
                .Take(10)
                .ToList();
        }

        private IEnumerable<string> SplitIngredients(string? text)
        {
            if (string.IsNullOrWhiteSpace(text))
                return Enumerable.Empty<string>();

            return text
                .Split(new[] { ',', ';', '\n', '\r' }, StringSplitOptions.RemoveEmptyEntries)
                .Select(x => x.Trim())
                .Where(x => !string.IsNullOrWhiteSpace(x) && x != "-");
        }

        private string GetCurrentUsername()
        {
            return User.FindFirstValue(ClaimTypes.Name)
                ?? User.FindFirstValue("username")
                ?? User.FindFirstValue("sub")
                ?? "unknown";
        }

        private string GetCurrentRole()
        {
            return User.FindFirstValue(ClaimTypes.Role)
                ?? User.FindFirstValue("role")
                ?? "staff";
        }

        private string GetCurrentFullName()
        {
            return User.FindFirstValue("fullName")
                ?? User.FindFirstValue("name")
                ?? GetCurrentUsername();
        }
    }
}
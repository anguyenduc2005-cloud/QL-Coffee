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
    public class IngredientController : ControllerBase
    {
        private readonly AppDbContext _context;

        public IngredientController(AppDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll(
            [FromQuery] string? keyword = null,
            [FromQuery] string? category = null,
            [FromQuery] string? status = null)
        {
            var query = _context.InventoryItems.AsQueryable();

            if (!string.IsNullOrWhiteSpace(keyword))
            {
                var k = keyword.Trim().ToLower();
                query = query.Where(x =>
                    x.ItemName.ToLower().Contains(k) ||
                    x.Sku.ToLower().Contains(k));
            }

            if (!string.IsNullOrWhiteSpace(category) && category != "Tất cả" && category != "all")
            {
                var c = category.Trim().ToLower();
                query = query.Where(x => x.Category.ToLower() == c);
            }

            var items = await query.OrderBy(x => x.ItemName).ToListAsync();

            foreach (var item in items)
            {
                item.Status = ResolveStatus(item.StockQuantity, item.MinStockLevel);
            }

            if (!string.IsNullOrWhiteSpace(status) && status != "all")
            {
                items = items
                    .Where(x => x.Status == status.Trim().ToLower())
                    .ToList();
            }

            return Ok(items);
        }

        [HttpGet("summary")]
        public async Task<IActionResult> GetSummary()
        {
            var items = await _context.InventoryItems.ToListAsync();

            foreach (var item in items)
            {
                item.Status = ResolveStatus(item.StockQuantity, item.MinStockLevel);
            }

            var result = new InventorySummaryResponse
            {
                TotalItems = items.Count,
                InStockItems = items.Count(x => x.Status == "in_stock"),
                LowStockItems = items.Count(x => x.Status == "low_stock" || x.Status == "out_of_stock"),
                TotalInventoryValue = items.Sum(x => x.StockQuantity * x.CostPrice)
            };

            return Ok(result);
        }

        [HttpGet("{id:int}")]
        public async Task<IActionResult> GetById(int id)
        {
            var item = await _context.InventoryItems
                .Include(x => x.Transactions!)
                .FirstOrDefaultAsync(x => x.InventoryItemId == id);

            if (item == null)
                return NotFound(new { message = "Không tìm thấy nguyên liệu." });

            item.Status = ResolveStatus(item.StockQuantity, item.MinStockLevel);

            return Ok(item);
        }

        [HttpPost]
        [Authorize(Roles = "admin,manager")]
        public async Task<IActionResult> Create([FromBody] CreateInventoryItemRequest request)
        {
            if (string.IsNullOrWhiteSpace(request.ItemName))
                return BadRequest(new { message = "Tên nguyên liệu không được để trống." });

            if (string.IsNullOrWhiteSpace(request.Sku))
                return BadRequest(new { message = "SKU không được để trống." });

            var sku = request.Sku.Trim();

            if (await _context.InventoryItems.AnyAsync(x => x.Sku.ToLower() == sku.ToLower()))
                return BadRequest(new { message = "SKU đã tồn tại." });

            var item = new InventoryItem
            {
                ItemName = request.ItemName.Trim(),
                Sku = sku,
                Category = string.IsNullOrWhiteSpace(request.Category) ? "Khác" : request.Category.Trim(),
                StockQuantity = request.StockQuantity,
                Unit = string.IsNullOrWhiteSpace(request.Unit) ? "kg" : request.Unit.Trim(),
                MinStockLevel = request.MinStockLevel,
                MaxStockLevel = request.MaxStockLevel,
                CostPrice = request.CostPrice,
                StorageLocation = request.StorageLocation?.Trim() ?? "",
                CreatedAt = DateTime.Now
            };

            item.Status = ResolveStatus(item.StockQuantity, item.MinStockLevel);

            _context.InventoryItems.Add(item);
            await _context.SaveChangesAsync();

            return Ok(item);
        }

        [HttpPut("{id:int}")]
        [Authorize(Roles = "admin,manager")]
        public async Task<IActionResult> Update(int id, [FromBody] UpdateInventoryItemRequest request)
        {
            var item = await _context.InventoryItems.FindAsync(id);

            if (item == null)
                return NotFound(new { message = "Không tìm thấy nguyên liệu." });

            if (string.IsNullOrWhiteSpace(request.ItemName))
                return BadRequest(new { message = "Tên nguyên liệu không được để trống." });

            if (string.IsNullOrWhiteSpace(request.Sku))
                return BadRequest(new { message = "SKU không được để trống." });

            var sku = request.Sku.Trim();

            var duplicatedSku = await _context.InventoryItems
                .AnyAsync(x => x.InventoryItemId != id && x.Sku.ToLower() == sku.ToLower());

            if (duplicatedSku)
                return BadRequest(new { message = "SKU đã tồn tại." });

            item.ItemName = request.ItemName.Trim();
            item.Sku = sku;
            item.Category = string.IsNullOrWhiteSpace(request.Category) ? "Khác" : request.Category.Trim();
            item.StockQuantity = request.StockQuantity;
            item.Unit = string.IsNullOrWhiteSpace(request.Unit) ? "kg" : request.Unit.Trim();
            item.MinStockLevel = request.MinStockLevel;
            item.MaxStockLevel = request.MaxStockLevel;
            item.CostPrice = request.CostPrice;
            item.StorageLocation = request.StorageLocation?.Trim() ?? "";
            item.Status = ResolveStatus(item.StockQuantity, item.MinStockLevel);
            item.UpdatedAt = DateTime.Now;

            await _context.SaveChangesAsync();

            return Ok(item);
        }

        [HttpPost("{id:int}/stock-in")]
        [Authorize(Roles = "admin,manager")]
        public async Task<IActionResult> StockIn(int id, [FromBody] StockInRequest request)
        {
            var item = await _context.InventoryItems.FindAsync(id);

            if (item == null)
                return NotFound(new { message = "Không tìm thấy nguyên liệu." });

            if (request.Quantity <= 0)
                return BadRequest(new { message = "Số lượng nhập phải lớn hơn 0." });

            item.StockQuantity += request.Quantity;
            item.Status = ResolveStatus(item.StockQuantity, item.MinStockLevel);
            item.UpdatedAt = DateTime.Now;

            var transaction = new InventoryTransaction
            {
                InventoryItemId = id,
                TransactionType = "import",
                Quantity = request.Quantity,
                UnitCost = request.UnitCost > 0 ? request.UnitCost : item.CostPrice,
                Note = string.IsNullOrWhiteSpace(request.Note) ? "Nhập kho" : request.Note.Trim(),
                CreatedAt = DateTime.Now
            };

            _context.InventoryTransactions.Add(transaction);
            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Nhập kho thành công.",
                item
            });
        }

        [HttpGet("{id:int}/transactions")]
        public async Task<IActionResult> GetTransactions(int id)
        {
            var existed = await _context.InventoryItems.AnyAsync(x => x.InventoryItemId == id);

            if (!existed)
                return NotFound(new { message = "Không tìm thấy nguyên liệu." });

            var transactions = await _context.InventoryTransactions
                .Where(x => x.InventoryItemId == id)
                .OrderByDescending(x => x.CreatedAt)
                .ToListAsync();

            return Ok(transactions);
        }

        [HttpDelete("{id:int}")]
        [Authorize(Roles = "admin,manager")]
        public async Task<IActionResult> Delete(int id)
        {
            var item = await _context.InventoryItems
                .FirstOrDefaultAsync(x => x.InventoryItemId == id);

            if (item == null)
                return NotFound(new { message = "Không tìm thấy nguyên liệu." });

            var hasTransactions = await _context.InventoryTransactions
                .AnyAsync(x => x.InventoryItemId == id);

            if (hasTransactions)
            {
                return BadRequest(new
                {
                    message = "Không thể xóa nguyên liệu này vì đã có lịch sử nhập/xuất kho. Bạn nên giữ lại để bảo toàn dữ liệu kho."
                });
            }

            try
            {
                _context.InventoryItems.Remove(item);
                await _context.SaveChangesAsync();

                return Ok(new { message = "Xóa nguyên liệu thành công." });
            }
            catch (DbUpdateException)
            {
                return BadRequest(new
                {
                    message = "Không thể xóa nguyên liệu này vì đang được liên kết với dữ liệu khác trong hệ thống."
                });
            }
        }

        private static string ResolveStatus(decimal quantity, decimal minStock)
        {
            if (quantity <= 0) return "out_of_stock";
            if (quantity <= minStock) return "low_stock";
            return "in_stock";
        }

        private string GetCurrentUsername()
        {
            return User.Identity?.Name
                   ?? User.Claims.FirstOrDefault(x => x.Type == ClaimTypes.Name)?.Value
                   ?? User.Claims.FirstOrDefault(x => x.Type == "unique_name")?.Value
                   ?? string.Empty;
        }

        private string GetCurrentFullName()
        {
            return User.Claims.FirstOrDefault(x => x.Type == "fullName")?.Value
                   ?? GetCurrentUsername();
        }

        private string GetCurrentRole()
        {
            return User.Claims.FirstOrDefault(x => x.Type == ClaimTypes.Role)?.Value
                   ?? User.Claims.FirstOrDefault(x => x.Type == "role")?.Value
                   ?? string.Empty;
        }
    }
}
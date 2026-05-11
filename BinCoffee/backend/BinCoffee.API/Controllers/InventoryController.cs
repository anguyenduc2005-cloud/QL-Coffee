using BinCoffee.API.Data;
using BinCoffee.API.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace BinCoffee.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class InventoryController : ControllerBase
    {
        private readonly AppDbContext _context;

        public InventoryController(AppDbContext context)
        {
            _context = context;
        }

        [HttpGet("summary")]
        public async Task<IActionResult> GetSummary()
        {
            var items = await _context.InventoryItems.ToListAsync();

            foreach (var item in items)
            {
                item.Status = ResolveStatus(item.StockQuantity, item.MinStockLevel);
            }

            return Ok(new
            {
                totalIngredients = items.Count,
                inStock = items.Count(x => x.Status == "in_stock"),
                lowStock = items.Count(x => x.Status == "low_stock"),
                outOfStock = items.Count(x => x.Status == "out_of_stock"),
                warningItems = items.Count(x => x.Status == "low_stock" || x.Status == "out_of_stock"),
                totalValue = items.Sum(x => x.StockQuantity * x.CostPrice)
            });
        }

        [HttpGet("stock")]
        public async Task<IActionResult> GetStock(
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
                    x.Sku.ToLower().Contains(k) ||
                    x.StorageLocation.ToLower().Contains(k));
            }

            if (!string.IsNullOrWhiteSpace(category) &&
                category.Trim().ToLower() != "all" &&
                category.Trim() != "Tất cả")
            {
                var c = category.Trim().ToLower();
                query = query.Where(x => x.Category.ToLower() == c);
            }

            var items = await query.OrderBy(x => x.ItemName).ToListAsync();

            foreach (var item in items)
            {
                item.Status = ResolveStatus(item.StockQuantity, item.MinStockLevel);
            }

            if (!string.IsNullOrWhiteSpace(status) &&
                status.Trim().ToLower() != "all")
            {
                var s = NormalizeStatus(status);
                items = items.Where(x => x.Status == s).ToList();
            }

            return Ok(items.Select(x => new
            {
                ingredientId = x.InventoryItemId,
                inventoryItemId = x.InventoryItemId,
                itemName = x.ItemName,
                ingredientName = x.ItemName,
                sku = x.Sku,
                category = x.Category,
                quantity = x.StockQuantity,
                stockQuantity = x.StockQuantity,
                unit = x.Unit,
                minStockLevel = x.MinStockLevel,
                maxStockLevel = x.MaxStockLevel,
                costPrice = x.CostPrice,
                stockValue = x.StockQuantity * x.CostPrice,
                storageLocation = x.StorageLocation,
                location = x.StorageLocation,
                status = x.Status,
                statusText = GetStatusText(x.Status),
                createdAt = x.CreatedAt,
                updatedAt = x.UpdatedAt
            }));
        }

        [HttpGet("history")]
        public async Task<IActionResult> GetHistory(
            [FromQuery] int? ingredientId = null,
            [FromQuery] string? type = null,
            [FromQuery] DateTime? fromDate = null,
            [FromQuery] DateTime? toDate = null)
        {
            var query = _context.InventoryTransactions
                .Include(x => x.InventoryItem)
                .AsQueryable();

            if (ingredientId.HasValue && ingredientId.Value > 0)
            {
                query = query.Where(x => x.InventoryItemId == ingredientId.Value);
            }

            if (!string.IsNullOrWhiteSpace(type) &&
                type.Trim().ToLower() != "all")
            {
                var normalizedType = NormalizeTransactionType(type);
                query = query.Where(x => x.TransactionType == normalizedType);
            }

            if (fromDate.HasValue)
            {
                query = query.Where(x => x.CreatedAt >= fromDate.Value);
            }

            if (toDate.HasValue)
            {
                var endDate = toDate.Value.Date.AddDays(1);
                query = query.Where(x => x.CreatedAt < endDate);
            }

            var transactions = await query
                .OrderByDescending(x => x.CreatedAt)
                .Take(300)
                .Select(x => new
                {
                    inventoryTransactionId = x.InventoryTransactionId,
                    id = x.InventoryTransactionId,
                    ingredientId = x.InventoryItemId,
                    inventoryItemId = x.InventoryItemId,
                    itemName = x.InventoryItem != null ? x.InventoryItem.ItemName : "",
                    ingredientName = x.InventoryItem != null ? x.InventoryItem.ItemName : "",
                    sku = x.InventoryItem != null ? x.InventoryItem.Sku : "",
                    transactionType = x.TransactionType,
                    type = x.TransactionType,
                    typeText = x.TransactionType == "import" ? "Nhập kho" : "Xuất kho",
                    quantity = x.Quantity,
                    unit = x.InventoryItem != null ? x.InventoryItem.Unit : "",
                    unitCost = x.UnitCost,
                    totalCost = x.Quantity * x.UnitCost,
                    note = x.Note,
                    createdAt = x.CreatedAt
                })
                .ToListAsync();

            return Ok(transactions);
        }

        [HttpGet("{ingredientId:int}/history")]
        public async Task<IActionResult> GetHistoryByIngredient(int ingredientId)
        {
            var existed = await _context.InventoryItems
                .AnyAsync(x => x.InventoryItemId == ingredientId);

            if (!existed)
                return NotFound(new { message = "Không tìm thấy nguyên liệu." });

            var transactions = await _context.InventoryTransactions
                .Where(x => x.InventoryItemId == ingredientId)
                .OrderByDescending(x => x.CreatedAt)
                .Select(x => new
                {
                    inventoryTransactionId = x.InventoryTransactionId,
                    id = x.InventoryTransactionId,
                    ingredientId = x.InventoryItemId,
                    inventoryItemId = x.InventoryItemId,
                    transactionType = x.TransactionType,
                    type = x.TransactionType,
                    typeText = x.TransactionType == "import" ? "Nhập kho" : "Xuất kho",
                    quantity = x.Quantity,
                    unitCost = x.UnitCost,
                    totalCost = x.Quantity * x.UnitCost,
                    note = x.Note,
                    createdAt = x.CreatedAt
                })
                .ToListAsync();

            return Ok(transactions);
        }

        [HttpPost("import")]
        [Authorize(Roles = "admin,manager")]
        public async Task<IActionResult> ImportStock([FromBody] InventoryImportRequest request)
        {
            if (request.IngredientId <= 0)
                return BadRequest(new { message = "Vui lòng chọn nguyên liệu." });

            if (request.Quantity <= 0)
                return BadRequest(new { message = "Số lượng nhập phải lớn hơn 0." });

            var item = await _context.InventoryItems
                .FirstOrDefaultAsync(x => x.InventoryItemId == request.IngredientId);

            if (item == null)
                return NotFound(new { message = "Không tìm thấy nguyên liệu." });

            var unitCost = request.UnitCost > 0 ? request.UnitCost : item.CostPrice;

            item.StockQuantity += request.Quantity;
            item.CostPrice = unitCost;
            item.Status = ResolveStatus(item.StockQuantity, item.MinStockLevel);
            item.UpdatedAt = DateTime.Now;

            var transaction = new InventoryTransaction
            {
                InventoryItemId = item.InventoryItemId,
                TransactionType = "import",
                Quantity = request.Quantity,
                UnitCost = unitCost,
                Note = string.IsNullOrWhiteSpace(request.Note)
                    ? "Nhập kho"
                    : request.Note.Trim(),
                CreatedAt = DateTime.Now
            };

            _context.InventoryTransactions.Add(transaction);
            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Nhập kho thành công.",
                item = new
                {
                    ingredientId = item.InventoryItemId,
                    itemName = item.ItemName,
                    sku = item.Sku,
                    quantity = item.StockQuantity,
                    unit = item.Unit,
                    costPrice = item.CostPrice,
                    status = item.Status,
                    statusText = GetStatusText(item.Status)
                },
                transaction
            });
        }

        [HttpPost("export")]
        [Authorize(Roles = "admin,manager")]
        public async Task<IActionResult> ExportStock([FromBody] InventoryExportRequest request)
        {
            if (request.IngredientId <= 0)
                return BadRequest(new { message = "Vui lòng chọn nguyên liệu." });

            if (request.Quantity <= 0)
                return BadRequest(new { message = "Số lượng xuất phải lớn hơn 0." });

            var item = await _context.InventoryItems
                .FirstOrDefaultAsync(x => x.InventoryItemId == request.IngredientId);

            if (item == null)
                return NotFound(new { message = "Không tìm thấy nguyên liệu." });

            // CHẶN XUẤT VƯỢT TỒN KHO
            if (request.Quantity > item.StockQuantity)
            {
                return BadRequest(new
                {
                    message = $"Không thể xuất kho. Số lượng tồn hiện tại chỉ còn {item.StockQuantity} {item.Unit}, nhưng bạn đang muốn xuất {request.Quantity} {item.Unit}."
                });
            }

            item.StockQuantity -= request.Quantity;
            item.Status = ResolveStatus(item.StockQuantity, item.MinStockLevel);
            item.UpdatedAt = DateTime.Now;

            var transaction = new InventoryTransaction
            {
                InventoryItemId = item.InventoryItemId,
                TransactionType = "export",
                Quantity = request.Quantity,
                UnitCost = item.CostPrice,
                Note = string.IsNullOrWhiteSpace(request.Note)
                    ? "Xuất kho"
                    : request.Note.Trim(),
                CreatedAt = DateTime.Now
            };

            _context.InventoryTransactions.Add(transaction);
            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Xuất kho thành công.",
                item = new
                {
                    ingredientId = item.InventoryItemId,
                    itemName = item.ItemName,
                    sku = item.Sku,
                    quantity = item.StockQuantity,
                    unit = item.Unit,
                    costPrice = item.CostPrice,
                    status = item.Status,
                    statusText = GetStatusText(item.Status)
                },
                transaction
            });
        }

        private static string ResolveStatus(decimal quantity, decimal minStock)
        {
            if (quantity <= 0) return "out_of_stock";
            if (quantity <= minStock) return "low_stock";
            return "in_stock";
        }

        private static string NormalizeStatus(string status)
        {
            var s = status.Trim().ToLower();

            if (s == "good" || s == "in" || s == "available" || s == "in_stock")
                return "in_stock";

            if (s == "low" || s == "low_stock")
                return "low_stock";

            if (s == "out" || s == "out_of_stock")
                return "out_of_stock";

            return s;
        }

        private static string NormalizeTransactionType(string type)
        {
            var t = type.Trim().ToLower();

            if (t == "in" || t == "import" || t == "stock_in")
                return "import";

            if (t == "out" || t == "export" || t == "stock_out")
                return "export";

            return t;
        }

        private static string GetStatusText(string status)
        {
            return status switch
            {
                "out_of_stock" => "Hết hàng",
                "low_stock" => "Sắp hết",
                _ => "Đủ hàng"
            };
        }
    }

    public class InventoryImportRequest
    {
        public int IngredientId { get; set; }
        public decimal Quantity { get; set; }
        public decimal UnitCost { get; set; }
        public string Note { get; set; } = string.Empty;
    }

    public class InventoryExportRequest
    {
        public int IngredientId { get; set; }
        public decimal Quantity { get; set; }
        public string Note { get; set; } = string.Empty;
    }
}
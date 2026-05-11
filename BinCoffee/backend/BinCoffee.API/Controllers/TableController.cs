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
    public class TableController : ControllerBase
    {
        private readonly AppDbContext _context;

        public TableController(AppDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var tables = await _context.Tables
                .Include(x => x.CurrentOrder)
                .OrderBy(x => x.TableId)
                .ToListAsync();

            return Ok(tables);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var table = await _context.Tables
                .Include(x => x.CurrentOrder)
                .FirstOrDefaultAsync(x => x.TableId == id);

            if (table == null)
                return NotFound(new { message = "Không tìm thấy bàn." });

            return Ok(table);
        }

        [HttpGet("{id}/current-order")]
        public async Task<IActionResult> GetCurrentOrder(int id)
        {
            var table = await _context.Tables
                .FirstOrDefaultAsync(x => x.TableId == id);

            if (table == null)
                return NotFound(new { message = "Không tìm thấy bàn." });

            if (table.CurrentOrderId == null)
                return Ok(null);

            var order = await _context.Orders
                .Include(x => x.Table)
                .Include(x => x.OrderItems!)
                    .ThenInclude(oi => oi.MenuItem)
                .FirstOrDefaultAsync(x => x.OrderId == table.CurrentOrderId);

            return Ok(order);
        }

        [HttpPost]
        [Authorize(Roles = "admin,manager")]
        public async Task<IActionResult> Create([FromBody] Table table)
        {
            if (string.IsNullOrWhiteSpace(table.TableName))
                return BadRequest(new { message = "Tên bàn không được để trống." });

            if (table.Capacity <= 0)
                return BadRequest(new { message = "Sức chứa phải lớn hơn 0." });

            var existed = await _context.Tables.AnyAsync(x =>
                x.TableName.ToLower() == table.TableName.Trim().ToLower());

            if (existed)
                return BadRequest(new { message = "Tên bàn đã tồn tại." });

            var newTable = new Table
            {
                TableName = table.TableName.Trim(),
                Capacity = table.Capacity,
                Area = string.IsNullOrWhiteSpace(table.Area) ? null : table.Area.Trim(),
                Status = string.IsNullOrWhiteSpace(table.Status) ? "available" : table.Status.Trim().ToLower()
            };

            _context.Tables.Add(newTable);
            await _context.SaveChangesAsync();

            return Ok(newTable);
        }

        [HttpPut("{id}")]
        [Authorize(Roles = "admin,manager")]
        public async Task<IActionResult> Update(int id, [FromBody] Table updated)
        {
            var table = await _context.Tables.FindAsync(id);
            if (table == null)
                return NotFound(new { message = "Không tìm thấy bàn." });

            if (string.IsNullOrWhiteSpace(updated.TableName))
                return BadRequest(new { message = "Tên bàn không được để trống." });

            if (updated.Capacity <= 0)
                return BadRequest(new { message = "Sức chứa phải lớn hơn 0." });

            var duplicated = await _context.Tables.AnyAsync(x =>
                x.TableId != id &&
                x.TableName.ToLower() == updated.TableName.Trim().ToLower());

            if (duplicated)
                return BadRequest(new { message = "Tên bàn đã tồn tại." });

            table.TableName = updated.TableName.Trim();
            table.Capacity = updated.Capacity;
            table.Area = string.IsNullOrWhiteSpace(updated.Area) ? null : updated.Area.Trim();

            await _context.SaveChangesAsync();
            return Ok(table);
        }

        [HttpPut("{id}/status")]
        [Authorize(Roles = "admin,manager,staff")]
        public async Task<IActionResult> UpdateStatus(int id, [FromBody] UpdateTableStatusDto request)
        {
            var table = await _context.Tables.FindAsync(id);
            if (table == null)
                return NotFound(new { message = "Không tìm thấy bàn." });

            if (string.IsNullOrWhiteSpace(request.Status))
                return BadRequest(new { message = "Trạng thái không được để trống." });

            var status = request.Status.Trim().ToLower();
            var validStatuses = new[] { "available", "occupied", "reserved" };

            if (!validStatuses.Contains(status))
                return BadRequest(new { message = "Trạng thái bàn không hợp lệ." });

            if (status == "available" && table.CurrentOrderId != null)
                return BadRequest(new { message = "Bàn đang có đơn mở, không thể chuyển về trống." });

            table.Status = status;
            await _context.SaveChangesAsync();

            return Ok(new { message = "Cập nhật trạng thái bàn thành công.", table });
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "admin")]
        public async Task<IActionResult> Delete(int id)
        {
            var table = await _context.Tables.FindAsync(id);
            if (table == null)
                return NotFound(new { message = "Không tìm thấy bàn." });

            if (table.CurrentOrderId != null)
                return BadRequest(new { message = "Bàn đang có đơn hoạt động, không thể xóa." });

            var hasOrders = await _context.Orders.AnyAsync(x => x.TableId == id);
            if (hasOrders)
                return BadRequest(new { message = "Bàn đã phát sinh đơn hàng, không thể xóa." });

            _context.Tables.Remove(table);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Xóa bàn thành công." });
        }
    }
}
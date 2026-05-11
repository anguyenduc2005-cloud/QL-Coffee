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
    public class MenuItemController : ControllerBase
    {
        private readonly AppDbContext _context;

        public MenuItemController(AppDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var items = await _context.MenuItems
                .Include(x => x.Category)
                .OrderBy(x => x.ItemName)
                .ToListAsync();

            return Ok(items);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var item = await _context.MenuItems
                .Include(x => x.Category)
                .FirstOrDefaultAsync(x => x.MenuItemId == id);

            if (item == null)
                return NotFound(new { message = "Không tìm thấy món." });

            return Ok(item);
        }

        [HttpPost]
        [Authorize(Roles = "admin")]
        public async Task<IActionResult> Create([FromBody] MenuItem item)
        {
            if (string.IsNullOrWhiteSpace(item.ItemName))
                return BadRequest(new { message = "Tên món không được để trống." });

            if (item.Price <= 0)
                return BadRequest(new { message = "Đơn giá phải lớn hơn 0." });

            var category = await _context.Categories.FindAsync(item.CategoryId);
            if (category == null)
                return BadRequest(new { message = "Danh mục không tồn tại." });

            var newItem = new MenuItem
            {
                ItemName = item.ItemName.Trim(),
                Description = string.IsNullOrWhiteSpace(item.Description) ? null : item.Description.Trim(),
                Price = item.Price,
                CategoryId = item.CategoryId,
                ImageUrl = string.IsNullOrWhiteSpace(item.ImageUrl) ? null : item.ImageUrl.Trim(),
                Status = string.IsNullOrWhiteSpace(item.Status) ? "available" : item.Status.Trim().ToLower()
            };

            _context.MenuItems.Add(newItem);
            await _context.SaveChangesAsync();

            var createdItem = await _context.MenuItems
                .Include(x => x.Category)
                .FirstAsync(x => x.MenuItemId == newItem.MenuItemId);

            return Ok(createdItem);
        }

        [HttpPut("{id}")]
        [Authorize(Roles = "admin,manager")]
        public async Task<IActionResult> Update(int id, [FromBody] MenuItem updatedItem)
        {
            var item = await _context.MenuItems.FindAsync(id);
            if (item == null)
                return NotFound(new { message = "Không tìm thấy món." });

            if (string.IsNullOrWhiteSpace(updatedItem.ItemName))
                return BadRequest(new { message = "Tên món không được để trống." });

            if (updatedItem.Price <= 0)
                return BadRequest(new { message = "Đơn giá phải lớn hơn 0." });

            var category = await _context.Categories.FindAsync(updatedItem.CategoryId);
            if (category == null)
                return BadRequest(new { message = "Danh mục không tồn tại." });

            item.ItemName = updatedItem.ItemName.Trim();
            item.Description = string.IsNullOrWhiteSpace(updatedItem.Description) ? null : updatedItem.Description.Trim();
            item.Price = updatedItem.Price;
            item.CategoryId = updatedItem.CategoryId;
            item.ImageUrl = string.IsNullOrWhiteSpace(updatedItem.ImageUrl) ? null : updatedItem.ImageUrl.Trim();
            item.Status = string.IsNullOrWhiteSpace(updatedItem.Status) ? "available" : updatedItem.Status.Trim().ToLower();

            await _context.SaveChangesAsync();

            var result = await _context.MenuItems
                .Include(x => x.Category)
                .FirstAsync(x => x.MenuItemId == id);

            return Ok(result);
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "admin")]
        public async Task<IActionResult> Delete(int id)
        {
            var item = await _context.MenuItems.FindAsync(id);
            if (item == null)
                return NotFound(new { message = "Không tìm thấy món." });

            var usedInOrder = await _context.OrderItems.AnyAsync(x => x.MenuItemId == id);
            if (usedInOrder)
                return BadRequest(new { message = "Món đã phát sinh trong đơn hàng, không thể xóa." });

            _context.MenuItems.Remove(item);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Xóa món thành công." });
        }
    }
}
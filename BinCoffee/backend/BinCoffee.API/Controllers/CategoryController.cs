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
    public class CategoryController : ControllerBase
    {
        private readonly AppDbContext _context;

        public CategoryController(AppDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var categories = await _context.Categories
                .OrderBy(x => x.CategoryName)
                .ToListAsync();

            return Ok(categories);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var category = await _context.Categories.FindAsync(id);
            if (category == null)
                return NotFound(new { message = "Không tìm thấy danh mục." });

            return Ok(category);
        }

        [HttpPost]
        [Authorize(Roles = "admin,manager")]
        public async Task<IActionResult> Create([FromBody] Category category)
        {
            if (string.IsNullOrWhiteSpace(category.CategoryName))
                return BadRequest(new { message = "Tên danh mục không được để trống." });

            var existed = await _context.Categories
                .AnyAsync(x => x.CategoryName.ToLower() == category.CategoryName.Trim().ToLower());

            if (existed)
                return BadRequest(new { message = "Danh mục đã tồn tại." });

            var newCategory = new Category
            {
                CategoryName = category.CategoryName.Trim(),
                Description = string.IsNullOrWhiteSpace(category.Description) ? null : category.Description.Trim()
            };

            _context.Categories.Add(newCategory);
            await _context.SaveChangesAsync();

            return Ok(newCategory);
        }

        [HttpPut("{id}")]
        [Authorize(Roles = "admin,manager")]
        public async Task<IActionResult> Update(int id, [FromBody] Category updatedCategory)
        {
            var category = await _context.Categories.FindAsync(id);
            if (category == null)
                return NotFound(new { message = "Không tìm thấy danh mục." });

            if (string.IsNullOrWhiteSpace(updatedCategory.CategoryName))
                return BadRequest(new { message = "Tên danh mục không được để trống." });

            var duplicated = await _context.Categories.AnyAsync(x =>
                x.CategoryId != id &&
                x.CategoryName.ToLower() == updatedCategory.CategoryName.Trim().ToLower());

            if (duplicated)
                return BadRequest(new { message = "Tên danh mục đã tồn tại." });

            category.CategoryName = updatedCategory.CategoryName.Trim();
            category.Description = string.IsNullOrWhiteSpace(updatedCategory.Description)
                ? null
                : updatedCategory.Description.Trim();

            await _context.SaveChangesAsync();
            return Ok(category);
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "admin")]
        public async Task<IActionResult> Delete(int id)
        {
            var category = await _context.Categories.FindAsync(id);
            if (category == null)
                return NotFound(new { message = "Không tìm thấy danh mục." });

            var used = await _context.MenuItems.AnyAsync(x => x.CategoryId == id);
            if (used)
                return BadRequest(new { message = "Danh mục đang được sử dụng bởi món ăn/thức uống, không thể xóa." });

            _context.Categories.Remove(category);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Xóa danh mục thành công." });
        }
    }
}
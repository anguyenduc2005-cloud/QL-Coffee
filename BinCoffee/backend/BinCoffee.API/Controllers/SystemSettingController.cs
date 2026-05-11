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
    [AllowAnonymous]
    public class SystemSettingController : ControllerBase
    {
        private readonly AppDbContext _context;

        public SystemSettingController(AppDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<ActionResult<List<SystemSettingItemDto>>> GetSystemSettings()
        {
            var settings = await _context.SystemSettings
                .OrderBy(x => x.SettingGroup)
                .ThenBy(x => x.SettingKey)
                .Select(x => new SystemSettingItemDto
                {
                    SystemSettingId = x.SystemSettingId,
                    SettingGroup = x.SettingGroup,
                    SettingKey = x.SettingKey,
                    SettingValue = x.SettingValue,
                    DataType = x.DataType,
                    UpdatedAt = x.UpdatedAt
                })
                .ToListAsync();

            return Ok(settings);
        }

        [HttpGet("group/{group}")]
        public async Task<ActionResult<SystemSettingGroupDto>> GetSystemSettingsByGroup(string group)
        {
            var normalizedGroup = group.Trim();

            var settings = await _context.SystemSettings
                .Where(x => x.SettingGroup == normalizedGroup)
                .OrderBy(x => x.SettingKey)
                .Select(x => new SystemSettingItemDto
                {
                    SystemSettingId = x.SystemSettingId,
                    SettingGroup = x.SettingGroup,
                    SettingKey = x.SettingKey,
                    SettingValue = x.SettingValue,
                    DataType = x.DataType,
                    UpdatedAt = x.UpdatedAt
                })
                .ToListAsync();

            return Ok(new SystemSettingGroupDto
            {
                SettingGroup = normalizedGroup,
                Items = settings
            });
        }

        [HttpPut]
        public async Task<IActionResult> UpdateSystemSettings([FromBody] UpdateSystemSettingsRequest request)
        {
            if (request == null || request.Items == null || request.Items.Count == 0)
            {
                return BadRequest(new { message = "Không có dữ liệu cài đặt để lưu." });
            }

            foreach (var item in request.Items)
            {
                if (string.IsNullOrWhiteSpace(item.SettingGroup) ||
                    string.IsNullOrWhiteSpace(item.SettingKey))
                {
                    continue;
                }

                var setting = await _context.SystemSettings.FirstOrDefaultAsync(x =>
                    x.SettingGroup == item.SettingGroup &&
                    x.SettingKey == item.SettingKey);

                if (setting == null)
                {
                    _context.SystemSettings.Add(new SystemSetting
                    {
                        SettingGroup = item.SettingGroup,
                        SettingKey = item.SettingKey,
                        SettingValue = item.SettingValue ?? "",
                        DataType = string.IsNullOrWhiteSpace(item.DataType) ? "string" : item.DataType,
                        UpdatedAt = DateTime.Now
                    });
                }
                else
                {
                    setting.SettingValue = item.SettingValue ?? "";
                    setting.DataType = string.IsNullOrWhiteSpace(item.DataType) ? "string" : item.DataType;
                    setting.UpdatedAt = DateTime.Now;
                }
            }

            await _context.SaveChangesAsync();

            return Ok(new { message = "Lưu cài đặt thành công." });
        }

        [HttpPut("group/{group}")]
        public async Task<IActionResult> UpdateSystemSettingsByGroup(
            string group,
            [FromBody] UpdateSystemSettingGroupRequest request)
        {
            if (request == null || request.Items == null || request.Items.Count == 0)
            {
                return BadRequest(new { message = "Không có dữ liệu cài đặt để lưu." });
            }

            var normalizedGroup = group.Trim();

            foreach (var item in request.Items)
            {
                if (string.IsNullOrWhiteSpace(item.SettingKey))
                {
                    continue;
                }

                var setting = await _context.SystemSettings.FirstOrDefaultAsync(x =>
                    x.SettingGroup == normalizedGroup &&
                    x.SettingKey == item.SettingKey);

                if (setting == null)
                {
                    _context.SystemSettings.Add(new SystemSetting
                    {
                        SettingGroup = normalizedGroup,
                        SettingKey = item.SettingKey,
                        SettingValue = item.SettingValue ?? "",
                        DataType = string.IsNullOrWhiteSpace(item.DataType) ? "string" : item.DataType,
                        UpdatedAt = DateTime.Now
                    });
                }
                else
                {
                    setting.SettingValue = item.SettingValue ?? "";
                    setting.DataType = string.IsNullOrWhiteSpace(item.DataType) ? "string" : item.DataType;
                    setting.UpdatedAt = DateTime.Now;
                }
            }

            await _context.SaveChangesAsync();

            return Ok(new { message = $"Lưu cài đặt nhóm {normalizedGroup} thành công." });
        }
    }
}
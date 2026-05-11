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
    public class OrderController : ControllerBase
    {
        private readonly AppDbContext _context;

        public OrderController(AppDbContext context)
        {
            _context = context;
        }

        [HttpPost]
        [Authorize(Roles = "admin,manager,staff")]
        public async Task<IActionResult> CreateOrder([FromBody] CreateOrderRequest request)
        {
            if (request.TableId <= 0)
                return BadRequest(new { message = "TableId không hợp lệ." });

            if (request.Items == null || request.Items.Count == 0)
                return BadRequest(new { message = "Đơn hàng phải có ít nhất một món." });

            var table = await _context.Tables.FirstOrDefaultAsync(x => x.TableId == request.TableId);
            if (table == null)
                return NotFound(new { message = "Không tìm thấy bàn." });

            if (table.CurrentOrderId != null)
                return BadRequest(new { message = "Bàn này đang có đơn mở. Hãy thêm món vào đơn hiện tại." });

            var validItems = request.Items
                .Where(x => x.MenuItemId > 0 && x.Quantity > 0)
                .ToList();

            if (validItems.Count == 0)
                return BadRequest(new { message = "Danh sách món không hợp lệ." });

            var menuItemIds = validItems.Select(x => x.MenuItemId).Distinct().ToList();

            var menuItems = await _context.MenuItems
                .Where(x => menuItemIds.Contains(x.MenuItemId))
                .ToDictionaryAsync(x => x.MenuItemId, x => x);

            if (menuItems.Count != menuItemIds.Count)
                return BadRequest(new { message = "Có món không tồn tại trong hệ thống." });

            if (menuItems.Values.Any(x => x.Status != "available"))
                return BadRequest(new { message = "Có món hiện không còn bán." });

            var order = new Order
            {
                TableId = request.TableId,
                CreatedAt = DateTime.Now,
                Status = "open",
                TotalAmount = 0
            };

            _context.Orders.Add(order);
            await _context.SaveChangesAsync();

            foreach (var item in validItems)
            {
                var menu = menuItems[item.MenuItemId];
                var lineTotal = item.Quantity * menu.Price;

                _context.OrderItems.Add(new OrderItem
                {
                    OrderId = order.OrderId,
                    MenuItemId = item.MenuItemId,
                    Quantity = item.Quantity,
                    UnitPrice = menu.Price,
                    LineTotal = lineTotal
                });

                order.TotalAmount += lineTotal;
            }

            table.CurrentOrderId = order.OrderId;
            table.Status = "occupied";

            await _context.SaveChangesAsync();

            var createdOrder = await GetOrderQuery()
                .FirstAsync(x => x.OrderId == order.OrderId);

            return Ok(createdOrder);
        }

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var orders = await GetOrderQuery()
                .OrderByDescending(x => x.CreatedAt)
                .ToListAsync();

            return Ok(orders);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var order = await GetOrderQuery()
                .FirstOrDefaultAsync(x => x.OrderId == id);

            if (order == null)
                return NotFound(new { message = "Không tìm thấy đơn hàng." });

            return Ok(order);
        }

        [HttpGet("table/{tableId}/open")]
        public async Task<IActionResult> GetOpenOrderByTable(int tableId)
        {
            var table = await _context.Tables.FirstOrDefaultAsync(x => x.TableId == tableId);
            if (table == null)
                return NotFound(new { message = "Không tìm thấy bàn." });

            if (table.CurrentOrderId == null)
                return Ok(null);

            var order = await GetOrderQuery()
                .FirstOrDefaultAsync(x => x.OrderId == table.CurrentOrderId);

            return Ok(order);
        }

        [HttpPost("{orderId}/items")]
        [Authorize(Roles = "admin,manager,staff")]
        public async Task<IActionResult> AddItems(int orderId, [FromBody] AddOrderItemsRequest request)
        {
            return await AddItemsInternal(orderId, request);
        }

        [HttpPost("{orderId}/add-items")]
        [Authorize(Roles = "admin,manager,staff")]
        public async Task<IActionResult> AddItemsAlias(int orderId, [FromBody] AddOrderItemsRequest request)
        {
            return await AddItemsInternal(orderId, request);
        }

        [HttpPut("items/{orderItemId}")]
        [Authorize(Roles = "admin,manager,staff")]
        public async Task<IActionResult> UpdateOrderItem(int orderItemId, [FromBody] UpdateOrderItemRequest request)
        {
            return await UpdateOrderItemInternal(orderItemId, request);
        }

        [HttpPut("order-detail/{orderItemId}")]
        [Authorize(Roles = "admin,manager,staff")]
        public async Task<IActionResult> UpdateOrderItemAlias(int orderItemId, [FromBody] UpdateOrderItemRequest request)
        {
            return await UpdateOrderItemInternal(orderItemId, request);
        }

        [HttpDelete("items/{orderItemId}")]
        [Authorize(Roles = "admin,manager,staff")]
        public async Task<IActionResult> DeleteOrderItem(int orderItemId)
        {
            return await DeleteOrderItemInternal(orderItemId);
        }

        [HttpDelete("order-detail/{orderItemId}")]
        [Authorize(Roles = "admin,manager,staff")]
        public async Task<IActionResult> DeleteOrderItemAlias(int orderItemId)
        {
            return await DeleteOrderItemInternal(orderItemId);
        }

        private async Task<IActionResult> AddItemsInternal(int orderId, AddOrderItemsRequest request)
        {
            var order = await _context.Orders
                .Include(x => x.OrderItems)
                .FirstOrDefaultAsync(x => x.OrderId == orderId);

            if (order == null)
                return NotFound(new { message = "Không tìm thấy đơn hàng." });

            if (order.Status != "open")
                return BadRequest(new { message = "Chỉ có thể thêm món vào đơn đang mở." });

            if (request.Items == null || request.Items.Count == 0)
                return BadRequest(new { message = "Danh sách món không hợp lệ." });

            var validItems = request.Items
                .Where(x => x.MenuItemId > 0 && x.Quantity > 0)
                .ToList();

            if (validItems.Count == 0)
                return BadRequest(new { message = "Danh sách món không hợp lệ." });

            var menuItemIds = validItems.Select(x => x.MenuItemId).Distinct().ToList();

            var menuItems = await _context.MenuItems
                .Where(x => menuItemIds.Contains(x.MenuItemId))
                .ToDictionaryAsync(x => x.MenuItemId, x => x);

            if (menuItems.Count != menuItemIds.Count)
                return BadRequest(new { message = "Có món không tồn tại trong hệ thống." });

            if (menuItems.Values.Any(x => x.Status != "available"))
                return BadRequest(new { message = "Có món hiện không còn bán." });

            foreach (var item in validItems)
            {
                var menu = menuItems[item.MenuItemId];
                var existingItem = order.OrderItems?.FirstOrDefault(x => x.MenuItemId == item.MenuItemId);

                if (existingItem != null)
                {
                    existingItem.Quantity += item.Quantity;
                    existingItem.LineTotal = existingItem.Quantity * existingItem.UnitPrice;
                }
                else
                {
                    _context.OrderItems.Add(new OrderItem
                    {
                        OrderId = orderId,
                        MenuItemId = item.MenuItemId,
                        Quantity = item.Quantity,
                        UnitPrice = menu.Price,
                        LineTotal = item.Quantity * menu.Price
                    });
                }
            }

            await _context.SaveChangesAsync();

            order.TotalAmount = await RecalculateOrderTotal(orderId);
            await _context.SaveChangesAsync();

            var updatedOrder = await GetOrderQuery()
                .FirstAsync(x => x.OrderId == orderId);

            return Ok(updatedOrder);
        }

        private async Task<IActionResult> UpdateOrderItemInternal(int orderItemId, UpdateOrderItemRequest request)
        {
            var orderItem = await _context.OrderItems
                .Include(x => x.Order)
                .FirstOrDefaultAsync(x => x.OrderItemId == orderItemId);

            if (orderItem == null)
                return NotFound(new { message = "Không tìm thấy dòng món trong đơn." });

            if (orderItem.Order == null || orderItem.Order.Status != "open")
                return BadRequest(new { message = "Chỉ có thể cập nhật món trong đơn đang mở." });

            if (request.Quantity <= 0)
                return BadRequest(new { message = "Số lượng phải lớn hơn 0." });

            orderItem.Quantity = request.Quantity;
            orderItem.LineTotal = request.Quantity * orderItem.UnitPrice;

            await _context.SaveChangesAsync();

            orderItem.Order.TotalAmount = await RecalculateOrderTotal(orderItem.OrderId);
            await _context.SaveChangesAsync();

            var updatedOrder = await GetOrderQuery()
                .FirstAsync(x => x.OrderId == orderItem.OrderId);

            return Ok(updatedOrder);
        }

        private async Task<IActionResult> DeleteOrderItemInternal(int orderItemId)
        {
            var orderItem = await _context.OrderItems
                .Include(x => x.Order)
                .FirstOrDefaultAsync(x => x.OrderItemId == orderItemId);

            if (orderItem == null)
                return NotFound(new { message = "Không tìm thấy dòng món trong đơn." });

            if (orderItem.Order == null || orderItem.Order.Status != "open")
                return BadRequest(new { message = "Chỉ có thể xóa món trong đơn đang mở." });

            var orderId = orderItem.OrderId;

            _context.OrderItems.Remove(orderItem);
            await _context.SaveChangesAsync();

            var hasAnyItem = await _context.OrderItems.AnyAsync(x => x.OrderId == orderId);
            var order = await _context.Orders.FindAsync(orderId);

            if (order == null)
                return NotFound(new { message = "Không tìm thấy đơn hàng." });

            if (!hasAnyItem)
            {
                var table = await _context.Tables.FirstOrDefaultAsync(x => x.CurrentOrderId == orderId);
                if (table != null)
                {
                    table.CurrentOrderId = null;
                    table.Status = "available";
                }

                _context.Orders.Remove(order);
                await _context.SaveChangesAsync();

                return Ok(new { message = "Đã xóa món cuối cùng, đơn hàng cũng được hủy." });
            }

            order.TotalAmount = await RecalculateOrderTotal(orderId);
            await _context.SaveChangesAsync();

            var updatedOrder = await GetOrderQuery()
                .FirstAsync(x => x.OrderId == orderId);

            return Ok(updatedOrder);
        }

        private async Task<decimal> RecalculateOrderTotal(int orderId)
        {
            return await _context.OrderItems
                .Where(x => x.OrderId == orderId)
                .SumAsync(x => x.LineTotal);
        }

        private IQueryable<Order> GetOrderQuery()
        {
            return _context.Orders
                .Include(x => x.Table)
                .Include(x => x.OrderItems!)
                    .ThenInclude(oi => oi.MenuItem)
                .Include(x => x.Invoice);
        }
    }
}
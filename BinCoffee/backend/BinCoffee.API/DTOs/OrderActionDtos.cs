namespace BinCoffee.API.DTOs
{
    public class AddOrderItemsRequest
    {
        public List<CreateOrderItemRequest> Items { get; set; } = new();
    }

    public class UpdateOrderItemRequest
    {
        public int Quantity { get; set; }
    }


    public class DashboardResponse
    {
        public int TotalTables { get; set; }
        public int AvailableTables { get; set; }
        public int OccupiedTables { get; set; }
        public int ReservedTables { get; set; }

        public int TotalOrdersToday { get; set; }
        public int TotalInvoicesToday { get; set; }
        public decimal RevenueToday { get; set; }

        public List<RevenuePointDto> RevenueLast7Days { get; set; } = new();
        public List<TopSellingItemDto> TopSellingItems { get; set; } = new();
        public List<RecentActivityDto> RecentActivities { get; set; } = new();
    }

    public class RevenuePointDto
    {
        public string Label { get; set; } = string.Empty;
        public decimal Revenue { get; set; }
    }

    public class TopSellingItemDto
    {
        public int MenuItemId { get; set; }
        public string ItemName { get; set; } = string.Empty;
        public int QuantitySold { get; set; }
        public decimal Revenue { get; set; }
    }

    public class RecentActivityDto
    {
        public string Activity { get; set; } = string.Empty;
        public string TableName { get; set; } = string.Empty;
        public string Time { get; set; } = string.Empty;
        public string Status { get; set; } = string.Empty;
    }
}
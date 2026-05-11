namespace BinCoffee.API.DTOs
{
    public class CreateShiftReportRequest
    {
        public DateTime ReportDate { get; set; }
        public string ShiftName { get; set; } = string.Empty;
        public decimal Revenue { get; set; }
        public int OrderCount { get; set; }
        public string AvailableIngredients { get; set; } = string.Empty;
        public string LowStockIngredients { get; set; } = string.Empty;
        public string OutOfStockIngredients { get; set; } = string.Empty;
        public string Notes { get; set; } = string.Empty;
    }

    public class UpdateShiftReportRequest
    {
        public DateTime ReportDate { get; set; }
        public string ShiftName { get; set; } = string.Empty;
        public decimal Revenue { get; set; }
        public int OrderCount { get; set; }
        public string AvailableIngredients { get; set; } = string.Empty;
        public string LowStockIngredients { get; set; } = string.Empty;
        public string OutOfStockIngredients { get; set; } = string.Empty;
        public string Notes { get; set; } = string.Empty;
    }

    public class ShiftReportSummaryResponse
    {
        public int TotalReports { get; set; }
        public decimal TotalRevenue { get; set; }
        public int TotalOrders { get; set; }
        public int ReportsWithLowStock { get; set; }
        public int ReportsWithOutOfStock { get; set; }
        public List<DailyRevenueItem> DailyRevenue { get; set; } = new();
        public List<IngredientFrequencyItem> TopLowStockIngredients { get; set; } = new();
    }

    public class DailyRevenueItem
    {
        public string Date { get; set; } = string.Empty;
        public decimal Revenue { get; set; }
        public int Orders { get; set; }
    }

    public class IngredientFrequencyItem
    {
        public string Name { get; set; } = string.Empty;
        public int Count { get; set; }
    }
}
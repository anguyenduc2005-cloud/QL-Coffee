namespace BinCoffee.API.Models
{
    public class ShiftReport
    {
        public int ShiftReportId { get; set; }

        public DateTime ReportDate { get; set; }

        public string ShiftName { get; set; } = string.Empty;
        // Ca sáng / Ca chiều / Ca tối

        public string StaffUsername { get; set; } = string.Empty;

        public string StaffFullName { get; set; } = string.Empty;

        public string Role { get; set; } = string.Empty;

        public decimal Revenue { get; set; }

        public int OrderCount { get; set; }

        public string AvailableIngredients { get; set; } = string.Empty;

        public string LowStockIngredients { get; set; } = string.Empty;

        public string OutOfStockIngredients { get; set; } = string.Empty;

        public string Notes { get; set; } = string.Empty;

        public DateTime CreatedAt { get; set; } = DateTime.Now;
    }
}
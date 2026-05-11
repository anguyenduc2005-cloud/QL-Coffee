namespace BinCoffee.API.DTOs
{
    public class CreatePromotionRequest
    {
        public string Code { get; set; } = string.Empty;
        public string Title { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public string PromotionType { get; set; } = "percent";
        public decimal DiscountValue { get; set; }
        public decimal MinOrderValue { get; set; }
        public decimal MaxDiscountValue { get; set; }
        public int BuyQuantity { get; set; }
        public int FreeQuantity { get; set; }
        public DateTime StartDate { get; set; }
        public DateTime EndDate { get; set; }
        public int UsageLimit { get; set; }
        public bool IsActive { get; set; } = true;
    }

    public class UpdatePromotionRequest
    {
        public string Code { get; set; } = string.Empty;
        public string Title { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public string PromotionType { get; set; } = "percent";
        public decimal DiscountValue { get; set; }
        public decimal MinOrderValue { get; set; }
        public decimal MaxDiscountValue { get; set; }
        public int BuyQuantity { get; set; }
        public int FreeQuantity { get; set; }
        public DateTime StartDate { get; set; }
        public DateTime EndDate { get; set; }
        public int UsageLimit { get; set; }
        public bool IsActive { get; set; }
    }

    public class TogglePromotionRequest
    {
        public bool IsActive { get; set; }
    }

    public class PromotionSummaryResponse
    {
        public int TotalPromotions { get; set; }
        public int ActivePromotions { get; set; }
        public int TotalUsage { get; set; }
        public decimal TotalDiscountAmount { get; set; }
    }
}
namespace BinCoffee.API.Models
{
    public class Promotion
    {
        public int PromotionId { get; set; }

        public string Code { get; set; } = string.Empty;

        public string Title { get; set; } = string.Empty;

        public string Description { get; set; } = string.Empty;

        public string PromotionType { get; set; } = "percent";
        // percent | amount | buy_x_get_y | voucher

        public decimal DiscountValue { get; set; }

        public decimal MinOrderValue { get; set; }

        public decimal MaxDiscountValue { get; set; }

        public int BuyQuantity { get; set; }

        public int FreeQuantity { get; set; }

        public DateTime StartDate { get; set; }

        public DateTime EndDate { get; set; }

        public int UsageCount { get; set; }

        public int UsageLimit { get; set; }

        public bool IsActive { get; set; } = true;

        public DateTime CreatedAt { get; set; } = DateTime.Now;

        public DateTime? UpdatedAt { get; set; }

        public ICollection<PromotionUsage>? Usages { get; set; }
    }
}
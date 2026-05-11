namespace BinCoffee.API.Models
{
    public class PromotionUsage
    {
        public int PromotionUsageId { get; set; }

        public int PromotionId { get; set; }
        public Promotion? Promotion { get; set; }

        public int? OrderId { get; set; }

        public decimal DiscountApplied { get; set; }

        public string CustomerName { get; set; } = string.Empty;

        public DateTime UsedAt { get; set; } = DateTime.Now;
    }
}
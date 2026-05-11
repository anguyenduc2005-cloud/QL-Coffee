namespace BinCoffee.API.Models
{
    public class LoyalCustomer
    {
        public int LoyalCustomerId { get; set; }

        public string CustomerCode { get; set; } = string.Empty;

        public string FullName { get; set; } = string.Empty;

        public string PhoneNumber { get; set; } = string.Empty;

        public string? Email { get; set; }

        public int RewardPoints { get; set; }

        public string Tier { get; set; } = "Bạc";
        // Bạc | Vàng | Bạch kim

        public int TotalOrders { get; set; }

        public decimal TotalSpent { get; set; }

        public bool IsActive { get; set; } = true;

        public DateTime CreatedAt { get; set; } = DateTime.Now;

        public DateTime? UpdatedAt { get; set; }
    }
}
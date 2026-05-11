namespace BinCoffee.API.DTOs
{
    public class CreateLoyalCustomerRequest
    {
        public string FullName { get; set; } = string.Empty;
        public string PhoneNumber { get; set; } = string.Empty;
        public string? Email { get; set; }
        public int RewardPoints { get; set; }
        public int TotalOrders { get; set; }
        public decimal TotalSpent { get; set; }
        public bool IsActive { get; set; } = true;
    }

    public class UpdateLoyalCustomerRequest
    {
        public string FullName { get; set; } = string.Empty;
        public string PhoneNumber { get; set; } = string.Empty;
        public string? Email { get; set; }
        public int RewardPoints { get; set; }
        public int TotalOrders { get; set; }
        public decimal TotalSpent { get; set; }
        public bool IsActive { get; set; } = true;
    }

    public class LoyalCustomerSummaryResponse
    {
        public int TotalCustomers { get; set; }
        public int TotalRewardPoints { get; set; }
        public decimal TotalRevenue { get; set; }
    }
}
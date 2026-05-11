namespace BinCoffee.API.Models
{
    public class InventoryItem
    {
        public int InventoryItemId { get; set; }

        public string ItemName { get; set; } = string.Empty;

        public string Sku { get; set; } = string.Empty;

        public string Category { get; set; } = "Khác";

        public decimal StockQuantity { get; set; }

        public string Unit { get; set; } = "kg";

        public decimal MinStockLevel { get; set; }

        public decimal MaxStockLevel { get; set; }

        public decimal CostPrice { get; set; }

        public string StorageLocation { get; set; } = string.Empty;

        public string Status { get; set; } = "in_stock";

        public DateTime CreatedAt { get; set; } = DateTime.Now;

        public DateTime? UpdatedAt { get; set; }

        public ICollection<InventoryTransaction>? Transactions { get; set; }
    }
}
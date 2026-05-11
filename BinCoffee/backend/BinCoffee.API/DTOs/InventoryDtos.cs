namespace BinCoffee.API.DTOs
{
    public class CreateInventoryItemRequest
    {
        public string ItemName { get; set; } = string.Empty;
        public string Sku { get; set; } = string.Empty;
        public string Category { get; set; } = "Khác";
        public decimal StockQuantity { get; set; }
        public string Unit { get; set; } = "kg";
        public decimal MinStockLevel { get; set; }
        public decimal MaxStockLevel { get; set; }
        public decimal CostPrice { get; set; }
        public string StorageLocation { get; set; } = string.Empty;
    }

    public class UpdateInventoryItemRequest
    {
        public string ItemName { get; set; } = string.Empty;
        public string Sku { get; set; } = string.Empty;
        public string Category { get; set; } = "Khác";
        public decimal StockQuantity { get; set; }
        public string Unit { get; set; } = "kg";
        public decimal MinStockLevel { get; set; }
        public decimal MaxStockLevel { get; set; }
        public decimal CostPrice { get; set; }
        public string StorageLocation { get; set; } = string.Empty;
    }

    public class StockInRequest
    {
        public decimal Quantity { get; set; }
        public decimal UnitCost { get; set; }
        public string Note { get; set; } = string.Empty;
    }

    public class InventorySummaryResponse
    {
        public int TotalItems { get; set; }
        public int InStockItems { get; set; }
        public int LowStockItems { get; set; }
        public decimal TotalInventoryValue { get; set; }
    }
}
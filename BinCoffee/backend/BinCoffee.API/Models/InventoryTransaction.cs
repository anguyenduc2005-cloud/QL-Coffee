namespace BinCoffee.API.Models
{
    public class InventoryTransaction
    {
        public int InventoryTransactionId { get; set; }

        public int InventoryItemId { get; set; }
        public InventoryItem? InventoryItem { get; set; }

        public string TransactionType { get; set; } = "import";

        public decimal Quantity { get; set; }

        public decimal UnitCost { get; set; }

        public string Note { get; set; } = string.Empty;

        public DateTime CreatedAt { get; set; } = DateTime.Now;
    }
}
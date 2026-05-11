namespace BinCoffee.API.Models
{
    public class Table
    {
        public int TableId { get; set; }
        public string TableName { get; set; } = string.Empty;
        public int Capacity { get; set; }
        public string Status { get; set; } = "available";
        public string? Area { get; set; }

        public int? CurrentOrderId { get; set; }
        public Order? CurrentOrder { get; set; }
    }
}
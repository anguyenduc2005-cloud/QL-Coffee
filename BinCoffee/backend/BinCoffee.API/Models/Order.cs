namespace BinCoffee.API.Models
{
    public class Order
    {
        public int OrderId { get; set; }

        public int TableId { get; set; }
        public Table? Table { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.Now;
        public DateTime? ClosedAt { get; set; }

        public string Status { get; set; } = "open";
        public decimal TotalAmount { get; set; }

        public ICollection<OrderItem>? OrderItems { get; set; }
        public Invoice? Invoice { get; set; }
    }
}
namespace BinCoffee.API.Models
{
    public class Invoice
    {
        public int InvoiceId { get; set; }

        public int OrderId { get; set; }
        public Order? Order { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.Now;
        public DateTime? PaidAt { get; set; }

        public decimal TotalAmount { get; set; }
        public string Status { get; set; } = "unpaid";
        public string PaymentMethod { get; set; } = "cash";
    }
}
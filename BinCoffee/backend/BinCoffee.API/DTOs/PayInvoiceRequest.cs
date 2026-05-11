namespace BinCoffee.API.DTOs
{
    public class PayInvoiceRequest
    {
        public string PaymentMethod { get; set; } = "cash";
        public string Username { get; set; } = string.Empty;
        public int? PromotionId { get; set; }
    }
}
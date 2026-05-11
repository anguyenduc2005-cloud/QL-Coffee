namespace BinCoffee.API.Models
{
    public class MenuItem
    {
        public int MenuItemId { get; set; }

        public string ItemName { get; set; } = string.Empty;

        public string? Description { get; set; }

        public decimal Price { get; set; }

        public int CategoryId { get; set; }

        public Category? Category { get; set; }

        public string? ImageUrl { get; set; }

        public string Status { get; set; } = "available";
    }
}
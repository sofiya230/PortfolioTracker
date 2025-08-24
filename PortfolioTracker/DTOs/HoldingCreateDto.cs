namespace PortfolioTracker.DTOs
{
    public class HoldingCreateDto
    {
        public string Ticker { get; set; } = string.Empty;
        public decimal Quantity { get; set; }
        public decimal BuyPrice { get; set; }
        public DateOnly PurchaseDate { get; set; }
        public string? Currency { get; set; } = "USD";
        public string? Notes { get; set; }
        public string AssetType { get; set; } = "Stock";

        public string? Unit { get; set; }
    }
}

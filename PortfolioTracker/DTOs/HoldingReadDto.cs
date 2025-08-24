namespace PortfolioTracker.DTOs
{
    public class HoldingReadDto
    {
        public int Id { get; set; }
        public string Ticker { get; set; } = string.Empty;
        public decimal Quantity { get; set; }
        public decimal BuyPrice { get; set; }
        public DateOnly PurchaseDate { get; set; }
        public string Currency { get; set; } = "USD";
        public string? Notes { get; set; }

        public required string AssetType { get; set; }
        public string Unit { get; set; } = "Shares";

    }
}

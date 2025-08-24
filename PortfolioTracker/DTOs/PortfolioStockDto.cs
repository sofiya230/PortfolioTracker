namespace PortfolioTracker.DTOs
{
    public class PortfolioStockDto
    {
        public int HoldingId { get; set; }
        public string Ticker { get; set; } = string.Empty;
        public decimal Quantity { get; set; }
        public decimal BuyPrice { get; set; }
        public DateOnly PurchaseDate { get; set; }
        public decimal? CurrentPrice { get; set; }
        public decimal? TotalValue { get; set; }
        public decimal? GainLoss { get; set; }

        public string? Currency { get; set; }
        public string? Notes { get; set; }
        public string Unit { get; set; } = "Shares";
    }
}

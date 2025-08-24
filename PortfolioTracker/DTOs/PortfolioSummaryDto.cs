namespace PortfolioTracker.DTOs
{
    public class PortfolioSummaryDto
    {
        public decimal TotalInvested { get; set; }
        public decimal TotalMarketValue { get; set; }
        public decimal TotalGainLoss { get; set; }
        public decimal GainLossPercentage { get; set; }
    }
}

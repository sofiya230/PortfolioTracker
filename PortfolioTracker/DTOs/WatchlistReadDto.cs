namespace PortfolioTracker.DTOs
{
    public class WatchlistReadDto
    {
        public int Id { get; set; }
        public required string Ticker { get; set; }
        public required string AssetType { get; set; }
        public decimal? CurrentPrice { get; set; }
        public DateTime CreatedAt { get; set; }
        public int UserId { get; set; }
    }
}

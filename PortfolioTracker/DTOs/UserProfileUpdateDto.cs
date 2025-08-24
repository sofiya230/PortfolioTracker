namespace PortfolioTracker.DTOs
{
    public class UserProfileUpdateDto
    {
        public required string Username { get; set; }
        public string? Email { get; set; }
    }
}

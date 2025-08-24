namespace PortfolioTracker.DTOs
{
    public class PasswordUpdateDto
    {
        public required string CurrentPassword { get; set; }
        public required string NewPassword { get; set; }
    }
}

using PortfolioTracker.Models;

public interface ITwoFactorCodeService
{
    Task<string> GenerateAndSendCodeAsync(User user);
    Task<bool> VerifyCodeAsync(int userId, string code);
}

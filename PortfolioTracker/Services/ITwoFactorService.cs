namespace PortfolioTracker.Services
{
    public interface ITwoFactorService
    {
       
            Task<bool> EnableTwoFactorAsync(int userId);
            Task<bool> DisableTwoFactorAsync(int userId);
        Task<string?> VerifyAndGenerateTokenAsync(int userId, string code);



    }
}

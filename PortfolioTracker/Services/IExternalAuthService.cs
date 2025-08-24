using PortfolioTracker.DTOs;

namespace PortfolioTracker.Services
{
    public interface IExternalAuthService
    {
        Task<AuthResponseDto?> VerifyGoogleTokenAndLoginAsync(string idToken);
    }
}

using PortfolioTracker.DTOs;

namespace PortfolioTracker.Services
{
    public interface IAuthService
    {
        Task<string> RegisterAsync(UserRegisterDto request);
        Task<object?> LoginAsync(UserLoginDto request);
        Task<string> VerifyEmailAsync(EmailVerifyDto request);
        string UpdateProfileAsync(UserProfileUpdateDto request);
        string UpdatePasswordAsync(PasswordUpdateDto request);
    }
}

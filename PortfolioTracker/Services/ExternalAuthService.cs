using Google.Apis.Auth;
using Microsoft.EntityFrameworkCore;
using PortfolioTracker.DTOs;
using PortfolioTracker.Models;
using PortfolioTracker.Utilities;

namespace PortfolioTracker.Services
{
    public class ExternalAuthService : IExternalAuthService
    {
        private readonly PortfolioDbContext _context;
        private readonly JwtTokenGenerator _tokenGenerator;
        private readonly IConfiguration _configuration;

        public ExternalAuthService(
            PortfolioDbContext context,
            JwtTokenGenerator tokenGenerator,
            IConfiguration configuration)
        {
            _context = context;
            _tokenGenerator = tokenGenerator;
            _configuration = configuration;
        }

        public async Task<AuthResponseDto?> VerifyGoogleTokenAndLoginAsync(string idToken)
        {
            var googleClientId = _configuration["GoogleOAuth:ClientId"];

            var settings = new GoogleJsonWebSignature.ValidationSettings
            {
                Audience = new[] { googleClientId }
            };

            GoogleJsonWebSignature.Payload payload;
            try
            {
                payload = await GoogleJsonWebSignature.ValidateAsync(idToken, settings);
            }
            catch
            {
                return null; 
            }

            var email = payload.Email;
            var name = payload.Name;

            var user = await _context.Users.FirstOrDefaultAsync(u => u.Email == email);
            if (user == null)
            {
                user = new User
                {
                    Email = email,
                    Username = name,
                    Role = "User",
                    Provider = "Google"
                };
                _context.Users.Add(user);
                await _context.SaveChangesAsync();
            }

          
            var jwt = _tokenGenerator.GenerateToken(user, rememberMe: false);

            return new AuthResponseDto
            {
                Token = jwt,
                Email = user.Email,
                Username = user.Username
            };
        }
    }
}

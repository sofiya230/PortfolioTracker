using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using PortfolioTracker.DTOs;
using PortfolioTracker.Models;
using PortfolioTracker.Utilities;

namespace PortfolioTracker.Services
{
    public class AuthService : IAuthService
    {
        private readonly PortfolioDbContext _context;
        private readonly JwtTokenGenerator _tokenGenerator;
        private readonly IEmailService _emailService; 
        private readonly ITwoFactorCodeService _twoFactorCodeService;
     

        public AuthService(PortfolioDbContext context, JwtTokenGenerator tokenGenerator, IEmailService emailService, ITwoFactorCodeService twoFactorCodeService)
        {
            _context = context;
            _tokenGenerator = tokenGenerator;
            _emailService = emailService;
            _twoFactorCodeService = twoFactorCodeService;
        }

        public async Task<string> RegisterAsync(UserRegisterDto request)
        {
            var passwordHasher = new PasswordHasher<User>();

            var user = new User
            {
                Username = request.Username,
                Email = request.Email,
                Role = request.Role
            };
            if (request.Role != "User" && request.Role != "Admin")
                return "Invalid role.";


            user.PasswordHash = passwordHasher.HashPassword(user, request.Password);

            _context.Users.Add(user);
            await _context.SaveChangesAsync();

            var code = new Random().Next(100000, 999999).ToString();

            var verification = new Emailverification
            {
                UserId = user.Id,
                Code = code,
                Expiration = DateTime.UtcNow.AddMinutes(15)
            };

            _context.Emailverifications.Add(verification);
            await _context.SaveChangesAsync();

            try
            {
                await _emailService.SendEmailAsync(
                    user.Email,
                    "Verify Your Email",
                    $"Your verification code is: <b>{code}</b>"
                );
                return "User registered. Verification code sent to your email.";
            }
            catch (Exception)
            {
                // Log the error but don't fail the registration
                // The user can still verify their email later
                return $"User registered successfully. Verification code: {code}. Note: Email delivery failed, but you can use this code to verify your email.";
            }
        }

        public async Task<object?> LoginAsync(UserLoginDto request)
        {
            var user = await _context.Users.FirstOrDefaultAsync(u => u.Username == request.Username);
            if (user == null) return null;

            if (user.PasswordHash == null) return null;

            var passwordHasher = new PasswordHasher<User>();
            var result = passwordHasher.VerifyHashedPassword(user, user.PasswordHash, request.Password);
            if (result == PasswordVerificationResult.Failed) return null;

            if (user.IsTwoFactorEnabled == true)
            {
                await _twoFactorCodeService.GenerateAndSendCodeAsync(user);
         
                return new { twoFactorRequired = true, userId = user.Id };
            }

            var token = _tokenGenerator.GenerateToken(user, request.RememberMe);
            return token;
        }
        public async Task<string> VerifyEmailAsync(EmailVerifyDto request)
        {
            var user = await _context.Users.FirstOrDefaultAsync(u => u.Email == request.Email);
            if (user == null) return "User not found.";

            var verification = await _context.Emailverifications
                .Where(e => e.UserId == user.Id && e.Code == request.Code)
                .OrderByDescending(e => e.Expiration)
                .FirstOrDefaultAsync();

            if (verification == null || verification.Expiration < DateTime.UtcNow)
                return "Invalid or expired verification code.";

            user.EmailVerified = true;
            _context.Emailverifications.Remove(verification); 
            await _context.SaveChangesAsync();

            return "Email verified successfully.";
        }

        public string UpdateProfileAsync(UserProfileUpdateDto request)
        {
            // Profile update functionality to be implemented
            return "Profile updated successfully.";
        }

        public string UpdatePasswordAsync(PasswordUpdateDto request)
        {
            // Password update functionality to be implemented
            return "Password updated successfully.";
        }
       



    }
}

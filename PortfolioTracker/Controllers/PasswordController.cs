using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PortfolioTracker.DTOs;
using PortfolioTracker.Models;

using PortfolioTracker.Services;
using PortfolioTracker.Utilities;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Configuration;

namespace PortfolioTracker.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class PasswordController : ControllerBase
    {
        private readonly PortfolioDbContext _context;
        private readonly IEmailService _emailService;
        private readonly IConfiguration _config;

        public PasswordController(PortfolioDbContext context, IEmailService emailService, IConfiguration config)
        {
            _context = context;
            _emailService = emailService;
            _config = config;
        }

        [HttpPost("forgot")]
        public async Task<IActionResult> ForgotPassword(ForgotPasswordDto request)
        {
            var user = await _context.Users.FirstOrDefaultAsync(u => u.Email == request.Email);
            if (user == null)
                return NotFound("User not found with this email.");

            var resetToken = Guid.NewGuid().ToString();
            user.PasswordResetToken = resetToken;
            user.ResetTokenExpiry = DateTime.UtcNow.AddHours(1);

            await _context.SaveChangesAsync();

            var baseUrl = _config["Frontend:BaseUrl"] ?? "http://localhost:5173"
;
            var resetLink = $"{baseUrl}/reset-password?token={resetToken}";

            var subject = "Reset Your Password";
            var body = $"Hi {user.Username},\n\nClick the link below to reset your password:\n{resetLink}";

            await _emailService.SendEmailAsync(user.Email, subject, body);

            return Ok("Password reset email sent.");
        }

        [HttpPost("reset")]
        public async Task<IActionResult> ResetPassword(ResetPasswordDto request)
        {
            var user = await _context.Users.FirstOrDefaultAsync(u =>
                u.PasswordResetToken == request.Token &&
                u.ResetTokenExpiry > DateTime.UtcNow);

            if (user == null)
                return BadRequest("Invalid or expired token.");

         
            var passwordHasher = new PasswordHasher<User>();
            user.PasswordHash = passwordHasher.HashPassword(user, request.NewPassword);

            user.PasswordResetToken = null;
            user.ResetTokenExpiry = null;

            await _context.SaveChangesAsync();

            return Ok("Password has been reset successfully.");
        }

    }
}
using PortfolioTracker.Models;
using PortfolioTracker.Services;
using PortfolioTracker.Utilities;
using Microsoft.EntityFrameworkCore;


public class TwoFactorCodeService : ITwoFactorCodeService
{
    private readonly PortfolioDbContext _context;
    private readonly IEmailService _emailService;

    public TwoFactorCodeService(PortfolioDbContext context, IEmailService emailService)
    {
        _context = context;
        _emailService = emailService;
    }

    public async Task<string> GenerateAndSendCodeAsync(User user)
    {
        var oldCodes = _context.Twofactorcodes.Where(c => c.UserId == user.Id);
        _context.Twofactorcodes.RemoveRange(oldCodes);
        await _context.SaveChangesAsync();

        var code = new Random().Next(100000, 999999).ToString();
        var expiry = DateTime.UtcNow.AddMinutes(10);

        var codeEntry = new Twofactorcode
        {
            UserId = user.Id,
            Code = code,
            Expiration = expiry
        };

        _context.Twofactorcodes.Add(codeEntry);
        await _context.SaveChangesAsync();

        await _emailService.SendEmailAsync(
            user.Email,
            "Your 2FA Code",
            $"Your code is: <b>{code}</b>");

        return code;
    }
    public async Task<bool> VerifyCodeAsync(int userId, string code)
    {
        var codeEntry = await _context.Twofactorcodes
            .Where(c => c.UserId == userId && c.Code == code && c.Expiration > DateTime.UtcNow)
            .OrderByDescending(c => c.Expiration)
            .FirstOrDefaultAsync();

        return codeEntry != null;
    }


}

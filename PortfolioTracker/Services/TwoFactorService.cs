using PortfolioTracker.Models;
using PortfolioTracker.Services;
using PortfolioTracker.Utilities;

public class TwoFactorService : ITwoFactorService
{
    private readonly PortfolioDbContext _context;
    private readonly ITwoFactorCodeService _twoFactorCodeService;
    private readonly JwtTokenGenerator _tokenGenerator;

    public TwoFactorService(PortfolioDbContext context, ITwoFactorCodeService twoFactorCodeService, JwtTokenGenerator tokenGenerator)
    {
        _context = context;
        _twoFactorCodeService = twoFactorCodeService;
        _tokenGenerator = tokenGenerator;
    }

    public async Task<bool> EnableTwoFactorAsync(int userId)
    {
        var user = await _context.Users.FindAsync(userId);
        if (user == null) return false;

        user.IsTwoFactorEnabled = true;
        await _context.SaveChangesAsync();
        return true;
    }

    public async Task<bool> DisableTwoFactorAsync(int userId)
    {
        var user = await _context.Users.FindAsync(userId);
        if (user == null) return false;

        user.IsTwoFactorEnabled = false;
        await _context.SaveChangesAsync();
        return true;
    }
    public async Task<string?> VerifyAndGenerateTokenAsync(int userId, string code)
    {
        var isValid = await _twoFactorCodeService.VerifyCodeAsync(userId, code);
        if (!isValid) return null;

        var user = await _context.Users.FindAsync(userId);
        if (user == null) return null;

        var token = _tokenGenerator.GenerateToken(user, false);
        return token;
    }

}

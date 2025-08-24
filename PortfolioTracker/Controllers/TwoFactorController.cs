using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PortfolioTracker.Services;

[ApiController]
[Route("api/2fa")]
public class TwoFactorController : ControllerBase
{
    private readonly ITwoFactorService _twoFactorService;
    private readonly ITwoFactorCodeService _twoFactorCodeService;

    public TwoFactorController(ITwoFactorService twoFactorService, ITwoFactorCodeService twoFactorCodeService)
    {
        _twoFactorService = twoFactorService;
        _twoFactorCodeService = twoFactorCodeService;
    }

    [HttpPost("enable")]
    public async Task<IActionResult> Enable2FA([FromQuery] int userId)
    {
        var result = await _twoFactorService.EnableTwoFactorAsync(userId);
        return result ? Ok("2FA enabled.") : NotFound("User not found.");
    }

    [HttpPost("disable")]
    public async Task<IActionResult> Disable2FA([FromQuery] int userId)
    {
        var result = await _twoFactorService.DisableTwoFactorAsync(userId);
        return result ? Ok("2FA disabled.") : NotFound("User not found.");
    }
    [HttpPost("verify")]
    public async Task<IActionResult> VerifyCode([FromBody] TwoFactorVerifyDto dto)
    {
        var token = await _twoFactorService.VerifyAndGenerateTokenAsync(dto.UserId, dto.Code);

        if (token == null)
            return Unauthorized("Invalid or expired 2FA code.");

        return Ok(new { Token = token });
    }


}

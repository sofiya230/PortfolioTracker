using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PortfolioTracker.DTOs;
using PortfolioTracker.Services;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class WatchlistController : ControllerBase
{
    private readonly IWatchlistService _watchlistService;
    private readonly IHttpContextAccessor _httpContextAccessor;

    public WatchlistController(IWatchlistService watchlistService, IHttpContextAccessor httpContextAccessor)
    {
        _watchlistService = watchlistService;
        _httpContextAccessor = httpContextAccessor;
    }

    private int GetUserId()
    {
        var userIdClaim = _httpContextAccessor.HttpContext?.User?.FindFirst("id")?.Value;
        return int.TryParse(userIdClaim, out int userId) ? userId : 0;
    }

    [HttpPost]
    public async Task<IActionResult> AddToWatchlist([FromBody] WatchlistCreateDto dto)
    {
        var userId = GetUserId();
        if (userId == 0) return Unauthorized();

        await _watchlistService.AddToWatchlistAsync(userId, dto);
        return Ok(new { message = "Added to watchlist." });
    }

    [HttpGet]
    public async Task<IActionResult> GetWatchlist()
    {
        var userId = GetUserId();
        if (userId == 0) return Unauthorized();

        var items = await _watchlistService.GetWatchlistAsync(userId);
        return Ok(items);
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> RemoveFromWatchlist(int id)
    {
        var userId = GetUserId();
        if (userId == 0) return Unauthorized();

        await _watchlistService.RemoveFromWatchlistAsync(id, userId);
        return Ok(new { message = "Removed from watchlist." });
    }
}

using PortfolioTracker.DTOs;

namespace PortfolioTracker.Services
{
    public interface IWatchlistService
    {
        Task AddToWatchlistAsync(int userId, WatchlistCreateDto dto);
        Task<IEnumerable<WatchlistReadDto>> GetWatchlistAsync(int userId);
        Task RemoveFromWatchlistAsync(int watchlistItemId, int userId);
    }
}

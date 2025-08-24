using Google;
using PortfolioTracker.Models;
using PortfolioTracker.Services;
using PortfolioTracker.DTOs;
using Microsoft.EntityFrameworkCore;

namespace PortfolioTracker.Services
{
    public class WatchlistService : IWatchlistService
    {
        private readonly PortfolioDbContext _context;
        private readonly IStockApiService _stockApi;

        public WatchlistService(PortfolioDbContext context, IStockApiService stockApi)
        {
            _context = context;
            _stockApi = stockApi;
        }

        public async Task AddToWatchlistAsync(int userId, WatchlistCreateDto dto)
        {
            var item = new WatchlistItem
            {
                Ticker = dto.Ticker.ToUpper(),
                AssetType = dto.AssetType,
                UserId = userId,
                CreatedAt = DateTime.UtcNow
            };

            _context.WatchlistItems.Add(item);
            await _context.SaveChangesAsync();
        }

        public async Task<IEnumerable<WatchlistReadDto>> GetWatchlistAsync(int userId)
        {
            var items = await _context.WatchlistItems
                .Where(w => w.UserId == userId)
                .ToListAsync();

            var result = new List<WatchlistReadDto>();

            foreach (var item in items)
            {
                decimal? price = item.AssetType.ToLower() switch
                {
                    "stock" or "etf" => await _stockApi.GetCurrentPriceAsync(item.Ticker),
                    "crypto" => await _stockApi.GetCryptoPriceAsync(item.Ticker),
                    "gold" => await _stockApi.GetGoldPriceAsync(item.Ticker),
                    _ => null
                };

                result.Add(new WatchlistReadDto
                {
                    Id = item.Id,
                    Ticker = item.Ticker,
                    AssetType = item.AssetType,
                    CurrentPrice = price,
                    CreatedAt = item.CreatedAt
                });
            }

            return result;
        }

        public async Task RemoveFromWatchlistAsync(int watchlistItemId, int userId)
        {
            var item = await _context.WatchlistItems
                .FirstOrDefaultAsync(w => w.Id == watchlistItemId && w.UserId == userId);

            if (item == null) return;

            _context.WatchlistItems.Remove(item);
            await _context.SaveChangesAsync();
        }
    }
}

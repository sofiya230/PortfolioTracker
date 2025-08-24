using Microsoft.EntityFrameworkCore;

using PortfolioTracker.DTOs;
using PortfolioTracker.Models;
using PortfolioTracker.Services;
using System;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.Extensions.Caching.Memory;


namespace PortfolioTracker.Services
{
    public class PortfolioService : IPortfolioService
    {
        private readonly PortfolioDbContext _context;
        private readonly IStockApiService _stockApiService;
        private readonly IMemoryCache _cache;

        public PortfolioService(PortfolioDbContext context, IStockApiService stockApiService, IMemoryCache cache)
        {
            _context = context;
            _stockApiService = stockApiService;
            _cache = cache;
        }

        public async Task<PortfolioSummaryDto> GetPortfolioSummaryAsync(int userId)
        {
            var holdings = await _context.Investments
                .Where(h => h.UserId == userId)
                .ToListAsync();

            decimal totalInvested = 0;
            decimal totalMarketValue = 0;

            foreach (var h in holdings)
            {
                totalInvested += h.Quantity * h.BuyPrice;

                decimal? currentPrice = h.AssetType.ToLower() switch
                {
                    "stock" => await _stockApiService.GetCurrentPriceAsync(h.Ticker),
                    "etf" => await _stockApiService.GetEtfPriceAsync(h.Ticker),
                    "crypto" => await _stockApiService.GetCryptoPriceAsync(h.Ticker),
                    "gold" => await _stockApiService.GetGoldPriceAsync(h.Ticker),
                    _ => null
                };

                if (currentPrice.HasValue)
                    totalMarketValue += h.Quantity * currentPrice.Value;
            }

            var gainLoss = totalMarketValue - totalInvested;
            var gainLossPercent = totalInvested == 0 ? 0 : (gainLoss / totalInvested) * 100;

            return new PortfolioSummaryDto
            {
                TotalInvested = Math.Round(totalInvested, 2),
                TotalMarketValue = Math.Round(totalMarketValue, 2),
                TotalGainLoss = Math.Round(gainLoss, 2),
                GainLossPercentage = Math.Round(gainLossPercent, 2)
            };
        }

    }
}

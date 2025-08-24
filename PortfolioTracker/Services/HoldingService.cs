using Microsoft.EntityFrameworkCore;
using PortfolioTracker.DTOs;
using PortfolioTracker.Models;

namespace PortfolioTracker.Services
{
    public class HoldingService : IHoldingService
    {
        private readonly PortfolioDbContext _context;
        private readonly IStockApiService _stockApi;

        public HoldingService(PortfolioDbContext context, IStockApiService stockApi)
        {
            _context = context;
            _stockApi = stockApi;
        }

        public async Task<List<HoldingReadDto>> GetHoldingsAsync(int userId)
        {
            return await _context.Investments
                .Where(i => i.UserId == userId)
                .Select(i => new HoldingReadDto
                {
                    Id = i.Id,
                    Ticker = i.Ticker,
                    Quantity = i.Quantity,
                    BuyPrice = i.BuyPrice,
                    PurchaseDate = i.PurchaseDate,
                    Currency = i.Currency ?? "USD",
                    Notes = i.Notes,
                    AssetType = i.AssetType,   
                    Unit = i.Unit ?? "Shares"             
                })
                .ToListAsync();
        }

        public async Task<HoldingReadDto?> GetHoldingByIdAsync(int userId, int holdingId)
        {
            var i = await _context.Investments
                .FirstOrDefaultAsync(x => x.Id == holdingId && x.UserId == userId);

            if (i == null) return null;

            return new HoldingReadDto
            {
                Id = i.Id,
                Ticker = i.Ticker,
                Quantity = i.Quantity,
                BuyPrice = i.BuyPrice,
                PurchaseDate = i.PurchaseDate,
                Currency = i.Currency ?? "USD",
                Notes = i.Notes,
                AssetType = i.AssetType,  
                Unit = i.Unit ?? "Shares"             
            };
        }

        public async Task<HoldingReadDto> CreateHoldingAsync(int userId, HoldingCreateDto dto)
        {
            var assetType = dto.AssetType?.Trim().ToLower() ?? "stock";

            string defaultUnit = assetType switch
            {
                "crypto" => "Coins",
                "gold" => "Grams",
                "etf" or "stock" => "Shares",
                _ => "Units"
            };

            var investment = new Investment
            {
                UserId = userId,
                Ticker = dto.Ticker,
                Quantity = dto.Quantity,
                BuyPrice = dto.BuyPrice,
                PurchaseDate = dto.PurchaseDate,
                Currency = dto.Currency,
                Notes = dto.Notes,
                AssetType = assetType, 
                Unit = dto.Unit ?? defaultUnit
            };

            _context.Investments.Add(investment);
            await _context.SaveChangesAsync();

            return new HoldingReadDto
            {
                Id = investment.Id,
                Ticker = investment.Ticker,
                Quantity = investment.Quantity,
                BuyPrice = investment.BuyPrice,
                PurchaseDate = investment.PurchaseDate,
                Currency = investment.Currency ?? "USD",
                Notes = investment.Notes,
                AssetType = investment.AssetType,
                Unit = investment.Unit
            };
        }

        public async Task<bool> UpdateHoldingAsync(int userId, int holdingId, HoldingCreateDto dto)
        {
            var i = await _context.Investments
                .FirstOrDefaultAsync(x => x.Id == holdingId && x.UserId == userId);

            if (i == null) return false;

            var assetType = dto.AssetType?.Trim().ToLower() ?? "stock";

            string defaultUnit = assetType switch
            {
                "crypto" => "Coins",
                "gold" => "Grams",
                "etf" or "stock" => "Shares",
                _ => "Units"
            };

            i.Ticker = dto.Ticker;
            i.Quantity = dto.Quantity;
            i.BuyPrice = dto.BuyPrice;
            i.PurchaseDate = dto.PurchaseDate;
            i.Currency = dto.Currency;
            i.Notes = dto.Notes;
            i.AssetType = assetType;
            i.Unit = dto.Unit ?? defaultUnit;

            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<bool> DeleteHoldingAsync(int userId, int holdingId)
        {
            var i = await _context.Investments
                .FirstOrDefaultAsync(x => x.Id == holdingId && x.UserId == userId);

            if (i == null) return false;

            _context.Investments.Remove(i);
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<List<PortfolioStockDto>> GetPortfolioAsync(int userId)
        {
            var holdings = await _context.Investments
                .Where(i => i.UserId == userId)
                .ToListAsync();

            var portfolio = new List<PortfolioStockDto>();

            foreach (var h in holdings)
            {
                decimal? currentPrice = h.AssetType.ToLower() switch
                {
                    "stock" => await _stockApi.GetCurrentPriceAsync(h.Ticker),
                    "etf" => await _stockApi.GetEtfPriceAsync(h.Ticker),
                    "crypto" => await _stockApi.GetCryptoPriceAsync(h.Ticker),
                    "gold" => await _stockApi.GetGoldPriceAsync(h.Ticker),
                    _ => null
                };

                decimal? totalValue = currentPrice.HasValue ? h.Quantity * currentPrice.Value : (decimal?)null;
                decimal? gainLoss = currentPrice.HasValue ? (currentPrice.Value - h.BuyPrice) * h.Quantity : (decimal?)null;

                portfolio.Add(new PortfolioStockDto
                {
                    HoldingId = h.Id,
                    Ticker = h.Ticker,
                    Quantity = h.Quantity,
                    BuyPrice = h.BuyPrice,
                    PurchaseDate = h.PurchaseDate,
                    CurrentPrice = currentPrice,
                    TotalValue = totalValue,
                    GainLoss = gainLoss,
                    Currency = h.Currency,
                    Notes = h.Notes,
                    Unit = h.Unit
                });
            }

            return portfolio;
        }

    }
}

using PortfolioTracker.DTOs;

namespace PortfolioTracker.Services
{
    public interface IStockApiService
    {
        Task<decimal?> GetCurrentPriceAsync(string ticker);
        Task<List<StockPricePoint>> GetHistoricalPricesAsync(string ticker);
        Task<decimal?> GetEtfPriceAsync(string ticker);
        Task<decimal?> GetCryptoPriceAsync(string ticker);
        Task<decimal?> GetGoldPriceAsync(string ticker);

        Task<List<StockPricePoint>> GetStockHistoryAsync(string ticker);
        Task<List<StockPricePoint>> GetEtfHistoryAsync(string ticker);
        Task<List<StockPricePoint>> GetCryptoHistoryAsync(string ticker);



    }
}

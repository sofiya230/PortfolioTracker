using Microsoft.Extensions.Caching.Memory;
using PortfolioTracker.DTOs;
using PortfolioTracker.Services;
using System.Net.Http;
using System.Text.Json;


public class AlphaVantageStockApiService : IStockApiService
{
    private readonly HttpClient _httpClient;
    private readonly string _apiKey;
    private readonly IMemoryCache _cache;

    public AlphaVantageStockApiService(HttpClient httpClient, IConfiguration config, IMemoryCache cache)
    {
        _httpClient = httpClient;
        _apiKey = config["AlphaVantage:ApiKey"]!;
        _cache = cache;
    }

    public async Task<decimal?> GetCurrentPriceAsync(string ticker)
    {
        string cacheKey = $"StockPrice_{ticker.ToUpper()}";

        if (_cache.TryGetValue(cacheKey, out decimal cachedPrice))
        {
           return cachedPrice;
        }

        var url = $"https://www.alphavantage.co/query?function=GLOBAL_QUOTE&symbol={ticker}&apikey={_apiKey}";
        var response = await _httpClient.GetAsync(url);

        if (!response.IsSuccessStatusCode)
            return null;

        var content = await response.Content.ReadAsStringAsync();
        using var json = JsonDocument.Parse(content);

        var root = json.RootElement;
        if (!root.TryGetProperty("Global Quote", out var quote) ||
            !quote.TryGetProperty("05. price", out var priceProp) ||
            !decimal.TryParse(priceProp.GetString(), out var price))
        {
            return null;
        }

        _cache.Set(cacheKey, price, TimeSpan.FromMinutes(10));

        return price;
    }


    
    public async Task<decimal?> GetEtfPriceAsync(string ticker)
    {
        string cacheKey = $"ETFPrice_{ticker.ToUpper()}";
        if (_cache.TryGetValue(cacheKey, out decimal cachedPrice)) return cachedPrice;

        var url = $"https://www.alphavantage.co/query?function=GLOBAL_QUOTE&symbol={ticker}&apikey={_apiKey}";
        var response = await _httpClient.GetAsync(url);
        if (!response.IsSuccessStatusCode) return null;

        var content = await response.Content.ReadAsStringAsync();
        using var json = JsonDocument.Parse(content);

        if (json.RootElement.TryGetProperty("Global Quote", out var quote) &&
            quote.TryGetProperty("05. price", out var priceProp) &&
            decimal.TryParse(priceProp.GetString(), out var price))
        {
            _cache.Set(cacheKey, price, TimeSpan.FromMinutes(10));
            return price;
        }

        return null;
    }

    public async Task<decimal?> GetCryptoPriceAsync(string ticker)
    {
        string cacheKey = $"CryptoPrice_{ticker.ToUpper()}";
        if (_cache.TryGetValue(cacheKey, out decimal cachedPrice)) return cachedPrice;

        var url = $"https://www.alphavantage.co/query?function=DIGITAL_CURRENCY_DAILY&symbol={ticker}&market=USD&apikey={_apiKey}";
        var response = await _httpClient.GetAsync(url);
        if (!response.IsSuccessStatusCode) return null;

        var content = await response.Content.ReadAsStringAsync();
        using var json = JsonDocument.Parse(content);

        if (json.RootElement.TryGetProperty("Time Series (Digital Currency Daily)", out var series))
        {
            var latest = series.EnumerateObject().FirstOrDefault().Value;
            if (latest.TryGetProperty("4. close", out var closeProp) &&
                decimal.TryParse(closeProp.GetString(), out var price))
            {
                _cache.Set(cacheKey, price, TimeSpan.FromMinutes(10));
                return price;
            }
        }

        return null;
    }





    public async Task<decimal?> GetGoldPriceAsync(string ticker) 
    {
        string cacheKey = $"GoldPrice_{ticker.ToUpper()}";
        if (_cache.TryGetValue(cacheKey, out decimal cachedPrice)) return cachedPrice;

        var url = $"https://www.alphavantage.co/query?function=CURRENCY_EXCHANGE_RATE&from_currency={ticker}&to_currency=USD&apikey={_apiKey}";
        var response = await _httpClient.GetAsync(url);
        if (!response.IsSuccessStatusCode) return null;

        var content = await response.Content.ReadAsStringAsync();
        using var json = JsonDocument.Parse(content);

        if (json.RootElement.TryGetProperty("Realtime Currency Exchange Rate", out var data) &&
            data.TryGetProperty("5. Exchange Rate", out var rateProp) &&
            decimal.TryParse(rateProp.GetString(), out var price))
        {
            _cache.Set(cacheKey, price, TimeSpan.FromMinutes(10));
            return price;
        } 

        return null;
    }
    public async Task<List<StockPricePoint>> GetStockHistoryAsync(string ticker)
    {
        var url = $"https://www.alphavantage.co/query?function=TIME_SERIES_DAILY&symbol={ticker}&apikey={_apiKey}";
        var response = await _httpClient.GetAsync(url);
        if (!response.IsSuccessStatusCode) return new List<StockPricePoint>();

        var content = await response.Content.ReadAsStringAsync();
        using var json = JsonDocument.Parse(content);

        if (!json.RootElement.TryGetProperty("Time Series (Daily)", out var series))
            return new List<StockPricePoint>();

        var result = new List<StockPricePoint>();
        var cutoff = DateTime.UtcNow.AddYears(-1);

        foreach (var item in series.EnumerateObject())
        {
            if (DateTime.TryParse(item.Name, out var date) && date >= cutoff &&
                item.Value.TryGetProperty("4. close", out var closeProp) &&
                decimal.TryParse(closeProp.GetString(), out var price))
            {
                result.Add(new StockPricePoint { Date = date, Price = price });
            }
        }

        return result.OrderBy(p => p.Date).ToList();
    }
    public async Task<List<StockPricePoint>> GetEtfHistoryAsync(string ticker)
    {
        return await GetStockHistoryAsync(ticker);  
    }
    public async Task<List<StockPricePoint>> GetCryptoHistoryAsync(string ticker)
    {
        var url = $"https://www.alphavantage.co/query?function=DIGITAL_CURRENCY_DAILY&symbol={ticker}&market=USD&apikey={_apiKey}";
        var response = await _httpClient.GetAsync(url);
        if (!response.IsSuccessStatusCode) return new List<StockPricePoint>();

        var content = await response.Content.ReadAsStringAsync();
        using var json = JsonDocument.Parse(content);

        if (!json.RootElement.TryGetProperty("Time Series (Digital Currency Daily)", out var series))
            return new List<StockPricePoint>();

        var result = new List<StockPricePoint>();
        var cutoff = DateTime.UtcNow.AddYears(-1);

        foreach (var item in series.EnumerateObject())
        {
            if (DateTime.TryParse(item.Name, out var date) && date >= cutoff &&
                item.Value.TryGetProperty("4a. close (USD)", out var closeProp) &&
                decimal.TryParse(closeProp.GetString(), out var price))
            {
                result.Add(new StockPricePoint { Date = date, Price = price });
            }
        }

        return result.OrderBy(p => p.Date).ToList();
    }

    public async Task<List<StockPricePoint>> GetHistoricalPricesAsync(string ticker)
    {
        var url = $"https://www.alphavantage.co/query?function=TIME_SERIES_DAILY&symbol={ticker}&apikey={_apiKey}";
        var response = await _httpClient.GetAsync(url);

        if (!response.IsSuccessStatusCode)
            return new List<StockPricePoint>();

        var content = await response.Content.ReadAsStringAsync();
        using var json = JsonDocument.Parse(content);

        var root = json.RootElement;

        if (!root.TryGetProperty("Time Series (Daily)", out var timeSeries))
            return new List<StockPricePoint>();

        var result = new List<StockPricePoint>();
        var cutoffDate = DateTime.UtcNow.AddYears(-1);

        foreach (var item in timeSeries.EnumerateObject())
        {
            if (DateTime.TryParse(item.Name, out var date) && date >= cutoffDate)
            {
                var dailyData = item.Value;
                if (dailyData.TryGetProperty("4. close", out var closeProp) &&
                    decimal.TryParse(closeProp.GetString(), out var price))
                {
                    result.Add(new StockPricePoint
                    {
                        Date = date,
                        Price = price
                    });
                }
            }
        }

        return result.OrderBy(x => x.Date).ToList();
    }



}

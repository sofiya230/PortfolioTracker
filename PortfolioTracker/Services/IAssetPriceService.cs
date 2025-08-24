public interface IAssetPriceService
{
    Task<decimal?> GetCurrentPriceAsync(string ticker, string assetType);
}

using PortfolioTracker.DTOs;

namespace PortfolioTracker.Services
{
    public interface IHoldingService
    {
        Task<List<HoldingReadDto>> GetHoldingsAsync(int userId);
        Task<HoldingReadDto?> GetHoldingByIdAsync(int userId, int holdingId);
        Task<HoldingReadDto> CreateHoldingAsync(int userId, HoldingCreateDto dto);
        Task<bool> UpdateHoldingAsync(int userId, int holdingId, HoldingCreateDto dto);
        Task<bool> DeleteHoldingAsync(int userId, int holdingId);
        Task<List<PortfolioStockDto>> GetPortfolioAsync(int userId);

    }
}

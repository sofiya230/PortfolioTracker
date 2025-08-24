using PortfolioTracker.DTOs;
using System.Threading.Tasks;

namespace PortfolioTracker.Services
{
    public interface IPortfolioService
    {
        Task<PortfolioSummaryDto> GetPortfolioSummaryAsync(int userId);

    }
}

using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PortfolioTracker.DTOs;
using PortfolioTracker.Services;
using System.Security.Claims;

namespace PortfolioTracker.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class PortfolioController : ControllerBase
    {
        private readonly IPortfolioService _portfolioService;
        private readonly IStockApiService _stockApiService;
        private readonly IHoldingService _holdingService;

        public PortfolioController(IPortfolioService portfolioService, IStockApiService stockApiService, IHoldingService holdingService)
        {
            _portfolioService = portfolioService;
            _stockApiService = stockApiService;
            _holdingService = holdingService;
        }

        private int GetUserId()
        {
            return int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value!);
        }

        [HttpGet("summary")]
        public async Task<ActionResult<PortfolioSummaryDto>> GetPortfolioSummary()
        {
            var userId = GetUserId();
            var summary = await _portfolioService.GetPortfolioSummaryAsync(userId);
            return Ok(summary);
        }

        [HttpGet("stock-history")]
        public async Task<ActionResult<List<StockPricePoint>>> GetStockHistory([FromQuery] string ticker)
        {
            var data = await _stockApiService.GetStockHistoryAsync(ticker);
            if (data == null || !data.Any())
                return NotFound("No stock history found.");
            return Ok(data);
        }

        [HttpGet("etf-history")]
        public async Task<ActionResult<List<StockPricePoint>>> GetEtfHistory([FromQuery] string ticker)
        {
            var data = await _stockApiService.GetEtfHistoryAsync(ticker);
            if (data == null || !data.Any())
                return NotFound("No ETF history found.");
            return Ok(data);
        }

        [HttpGet("crypto-history")]
        public async Task<ActionResult<List<StockPricePoint>>> GetCryptoHistory([FromQuery] string ticker)
        {
            var data = await _stockApiService.GetCryptoHistoryAsync(ticker);
            if (data == null || !data.Any())
                return NotFound("No crypto history found.");
            return Ok(data);
        }

        [HttpGet("portfolio")]
        public async Task<ActionResult<List<PortfolioStockDto>>> GetPortfolio()
        {
            var userId = GetUserId();
            var portfolio = await _holdingService.GetPortfolioAsync(userId);
            return Ok(portfolio);
        }
    }
}

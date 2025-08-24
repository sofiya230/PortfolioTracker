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
    public class HoldingsController : ControllerBase
    {
        private readonly IHoldingService _holdingService;

        public HoldingsController(IHoldingService holdingService)
        {
            _holdingService = holdingService;
        }

      
        [HttpGet]
        public async Task<IActionResult> GetHoldings()
        {
            int userId = GetUserId();
            var holdings = await _holdingService.GetHoldingsAsync(userId);
            return Ok(holdings);
        }

      
        [HttpGet("{id}")]
        public async Task<IActionResult> GetHoldingById(int id)
        {
            int userId = GetUserId();
            var holding = await _holdingService.GetHoldingByIdAsync(userId, id);
            if (holding == null) return NotFound();
            return Ok(holding);
        }

      
        [HttpPost]
        public async Task<IActionResult> CreateHolding([FromBody] HoldingCreateDto dto)
        {
            int userId = GetUserId();
            var result = await _holdingService.CreateHoldingAsync(userId, dto);
            return Ok(result);
        }

   
        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateHolding(int id, [FromBody] HoldingCreateDto dto)
        {
            int userId = GetUserId();
            var success = await _holdingService.UpdateHoldingAsync(userId, id, dto);
            if (!success) return NotFound();
            return NoContent();
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteHolding(int id)
        {
            int userId = GetUserId();
            var success = await _holdingService.DeleteHoldingAsync(userId, id);
            if (!success) return NotFound();
            return NoContent();
        }

       
        private int GetUserId()
        {
            return int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        }

       

    }
}

using Microsoft.AspNetCore.Mvc;
using PortfolioTracker.DTOs;
using PortfolioTracker.Services;

namespace PortfolioTracker.Controllers
{
    [ApiController]
    [Route("api/oauth")]
    public class GoogleAuthController : ControllerBase
    {
        private readonly IExternalAuthService _externalAuthService;

        public GoogleAuthController(IExternalAuthService externalAuthService)
        {
            _externalAuthService = externalAuthService;
        }

        [HttpPost("google/callback")]
        public async Task<IActionResult> GoogleCallback([FromBody] GoogleTokenDto tokenDto)
        {
            var authResponse = await _externalAuthService.VerifyGoogleTokenAndLoginAsync(tokenDto.IdToken);

            if (authResponse == null)
                return Unauthorized("Invalid Google token");

            return Ok(authResponse);  
        }
    }
}

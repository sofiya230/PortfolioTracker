using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PortfolioTracker.DTOs;
using PortfolioTracker.Services;

namespace PortfolioTracker.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class UserController : ControllerBase
    {
        private readonly IAuthService _authService;

        public UserController(IAuthService authService)
        {
            _authService = authService;
        }

        [HttpPost("register")]
        public async Task<IActionResult> Register(UserRegisterDto request)
        {
            var result = await _authService.RegisterAsync(request);
            return Ok(result);
        }

        [HttpGet("secure-data")]
        [Authorize]
        public IActionResult GetSecureData()
        {
            return Ok("This is protected data only visible to authenticated users.");
        }

        [HttpPost("login")]
        public async Task<IActionResult> Login(UserLoginDto request)
        {
            var result = await _authService.LoginAsync(request);
            if (result is null)
                return Unauthorized("Invalid credentials");

            return Ok(result);
        }

        [Authorize(Roles = "Admin")]
        [HttpGet("admin-only")]
        public IActionResult GetAdminData()
        {
            return Ok("This data is only for Admins.");
        }

        [HttpPost("verify-email")]
        public async Task<IActionResult> VerifyEmail([FromBody] EmailVerifyDto request)
        {
            var result = await _authService.VerifyEmailAsync(request);
            if (result == "Email verified successfully.")
                return Ok(result);

            return BadRequest(result);
        }

        [HttpPut("profile")]
        [Authorize]
        public IActionResult UpdateProfile([FromBody] UserProfileUpdateDto request)
        {
            var result = _authService.UpdateProfileAsync(request);
            if (result == "Profile updated successfully.")
                return Ok(result);

            return BadRequest(result);
        }

        [HttpPut("password")]
        [Authorize]
        public IActionResult UpdatePassword([FromBody] PasswordUpdateDto request)
        {
            var result = _authService.UpdatePasswordAsync(request);
            if (result == "Password updated successfully.")
                return Ok(result);

            return BadRequest(result);
        }
    }
}


using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Portfolio.Api.Data;
using Portfolio.Api.Models.Responses;
using Portfolio.Api.Services;

namespace Portfolio.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/dashboard")]
public sealed class DashboardController(
    PortfolioDbContext db,
    PortfolioService portfolioService) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<DashboardResponse>> GetDashboard()
    {
        var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var transactions = await db.Transactions
            .Where(transaction => transaction.UserId == userId)
            .OrderBy(transaction => transaction.OccurredAt)
            .ToListAsync();
        var dashboard = portfolioService.BuildDashboard(transactions);

        return Ok(dashboard);
    }
}

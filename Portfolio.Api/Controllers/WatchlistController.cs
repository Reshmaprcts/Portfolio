using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Portfolio.Api.Data;
using Portfolio.Api.Models.Entities;
using Portfolio.Api.Models.Requests;
using Portfolio.Api.Models.Responses;

namespace Portfolio.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/watchlist")]
public sealed class WatchlistController(PortfolioDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<List<WatchlistResponse>>> GetWatchlist()
    {
        var userId = GetUserId();
        var items = await db.WatchlistItems
            .Where(item => item.UserId == userId)
            .OrderBy(item => item.Symbol)
            .Select(item => new WatchlistResponse(item.Id, item.Symbol, item.CompanyName))
            .ToListAsync();

        return Ok(items);
    }

    [HttpPost]
    public async Task<IActionResult> AddToWatchlist(WatchlistRequest request)
    {
        var userId = GetUserId();
        var symbol = request.Symbol?.Trim().ToUpperInvariant() ?? string.Empty;
        var companyName = request.CompanyName?.Trim() ?? string.Empty;

        if (symbol.Length is < 1 or > 12 || companyName.Length > 100)
        {
            return BadRequest(new { message = "Enter a valid ticker symbol and company name." });
        }

        if (await db.WatchlistItems.AnyAsync(item => item.UserId == userId && item.Symbol == symbol))
        {
            return Conflict(new { message = "This ticker is already on your watchlist." });
        }

        var item = new WatchlistItem
        {
            UserId = userId,
            Symbol = symbol,
            CompanyName = companyName
        };
        db.WatchlistItems.Add(item);
        await db.SaveChangesAsync();

        var response = new WatchlistResponse(item.Id, item.Symbol, item.CompanyName);
        return Created($"/api/watchlist/{item.Id}", response);
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> RemoveFromWatchlist(int id)
    {
        var item = await db.WatchlistItems
            .SingleOrDefaultAsync(entry => entry.Id == id && entry.UserId == GetUserId());

        if (item is null)
        {
            return NotFound();
        }

        db.WatchlistItems.Remove(item);
        await db.SaveChangesAsync();
        return NoContent();
    }

    private int GetUserId() =>
        int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
}

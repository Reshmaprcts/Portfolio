using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Portfolio.Api.Data;
using Portfolio.Api.Models.Entities;
using Portfolio.Api.Models.Requests;
using Portfolio.Api.Models.Responses;
using Portfolio.Api.Services;

namespace Portfolio.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/transactions")]
public sealed class TransactionsController(
    PortfolioDbContext db,
    PortfolioService portfolioService) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<List<TransactionResponse>>> GetTransactions()
    {
        var transactions = await db.Transactions
            .Where(transaction => transaction.UserId == GetUserId())
            .OrderByDescending(transaction => transaction.OccurredAt)
            .ToListAsync();

        return Ok(transactions.Select(portfolioService.ToResponse).ToList());
    }

    [HttpPost]
    public async Task<IActionResult> AddTransaction(TransactionRequest request)
    {
        var userId = GetUserId();
        var type = request.Type?.Trim().ToLowerInvariant() ?? string.Empty;
        if (type is not ("deposit" or "withdrawal" or "buy" or "sell"))
        {
            return BadRequest(new { message = "Choose deposit, withdrawal, buy, or sell." });
        }

        var existing = await db.Transactions
            .Where(transaction => transaction.UserId == userId)
            .OrderBy(transaction => transaction.OccurredAt)
            .ToListAsync();
        var ledger = portfolioService.CalculateLedger(existing);

        PortfolioTransaction transaction;
        if (type is "deposit" or "withdrawal")
        {
            if (request.Amount is null or <= 0)
            {
                return BadRequest(new { message = "Enter an amount greater than zero." });
            }

            if (type == "withdrawal" && request.Amount > ledger.Cash)
            {
                return BadRequest(new { message = "There is not enough cash available to withdraw." });
            }

            transaction = new PortfolioTransaction
            {
                UserId = userId,
                Type = type,
                Amount = request.Amount.Value
            };
        }
        else
        {
            var symbol = request.Symbol?.Trim().ToUpperInvariant();
            if (string.IsNullOrWhiteSpace(symbol) || symbol.Length > 12 ||
                request.Quantity is null or <= 0 || request.UnitPrice is null or <= 0)
            {
                return BadRequest(new { message = "Enter a ticker, quantity, and price greater than zero." });
            }

            var position = ledger.Positions.GetValueOrDefault(symbol);
            if (type == "sell" && (position is null || position.Quantity < request.Quantity.Value))
            {
                return BadRequest(new { message = "You do not hold enough shares to sell that quantity." });
            }

            var total = request.Quantity.Value * request.UnitPrice.Value;
            if (type == "buy" && ledger.Cash < total)
            {
                return BadRequest(new { message = "Add cash to your account before recording this purchase." });
            }

            transaction = new PortfolioTransaction
            {
                UserId = userId,
                Type = type,
                Symbol = symbol,
                Quantity = request.Quantity.Value,
                UnitPrice = request.UnitPrice.Value
            };
        }

        db.Transactions.Add(transaction);
        await db.SaveChangesAsync();
        return Created($"/api/transactions/{transaction.Id}", portfolioService.ToResponse(transaction));
    }

    private int GetUserId() =>
        int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
}

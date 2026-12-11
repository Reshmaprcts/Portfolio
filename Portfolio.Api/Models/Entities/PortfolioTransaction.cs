namespace Portfolio.Api.Models.Entities;

public sealed class PortfolioTransaction
{
    public int Id { get; set; }
    public int UserId { get; set; }
    public required string Type { get; set; }
    public string? Symbol { get; set; }
    public decimal Quantity { get; set; }
    public decimal UnitPrice { get; set; }
    public decimal Amount { get; set; }
    public DateTime OccurredAt { get; set; } = DateTime.UtcNow;
}

namespace Portfolio.Api.Models.Portfolio;

public sealed record PortfolioLedger(decimal Cash, Dictionary<string, PositionState> Positions);

public sealed class PositionState(string symbol)
{
    public string Symbol { get; } = symbol;
    public decimal Quantity { get; set; }
    public decimal CostBasis { get; set; }
    public decimal LastPrice { get; set; }
}

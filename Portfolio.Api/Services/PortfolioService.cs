using Portfolio.Api.Models.Entities;
using Portfolio.Api.Models.Portfolio;
using Portfolio.Api.Models.Responses;

namespace Portfolio.Api.Services;

public sealed class PortfolioService
{
    public TransactionResponse ToResponse(PortfolioTransaction transaction) =>
        new(transaction.Id, transaction.Type, transaction.Symbol, transaction.Quantity,
            transaction.UnitPrice, transaction.Amount, transaction.OccurredAt);

    public PortfolioLedger CalculateLedger(IEnumerable<PortfolioTransaction> transactions)
    {
        var cash = 0m;
        var positions = new Dictionary<string, PositionState>(StringComparer.OrdinalIgnoreCase);

        foreach (var transaction in transactions)
        {
            switch (transaction.Type)
            {
                case "deposit":
                    cash += transaction.Amount;
                    break;
                case "withdrawal":
                    cash -= transaction.Amount;
                    break;
                case "buy":
                {
                    cash -= transaction.Quantity * transaction.UnitPrice;
                    var position = positions.GetValueOrDefault(transaction.Symbol!)
                        ?? new PositionState(transaction.Symbol!);
                    position.CostBasis += transaction.Quantity * transaction.UnitPrice;
                    position.Quantity += transaction.Quantity;
                    position.LastPrice = transaction.UnitPrice;
                    positions[transaction.Symbol!] = position;
                    break;
                }
                case "sell":
                {
                    cash += transaction.Quantity * transaction.UnitPrice;
                    var position = positions[transaction.Symbol!];
                    var averageCost = position.CostBasis / position.Quantity;
                    position.CostBasis -= averageCost * transaction.Quantity;
                    position.Quantity -= transaction.Quantity;
                    position.LastPrice = transaction.UnitPrice;
                    break;
                }
            }
        }

        return new PortfolioLedger(cash, positions);
    }

    public DashboardResponse BuildDashboard(IEnumerable<PortfolioTransaction> transactions)
    {
        var orderedTransactions = transactions.OrderBy(transaction => transaction.OccurredAt).ToList();
        var ledger = CalculateLedger(orderedTransactions);
        var positions = ledger.Positions.Values
            .Where(position => position.Quantity > 0)
            .OrderBy(position => position.Symbol)
            .Select(position => new PositionResponse(
                position.Symbol,
                position.Quantity,
                position.CostBasis,
                position.LastPrice,
                position.Quantity * position.LastPrice))
            .ToList();
        var totalValue = ledger.Cash + positions.Sum(position => position.MarketValue);
        var netContributions = orderedTransactions
            .Where(transaction => transaction.Type is "deposit" or "withdrawal")
            .Sum(transaction => transaction.Type == "deposit" ? transaction.Amount : -transaction.Amount);

        return new DashboardResponse(
            ledger.Cash,
            positions.Sum(position => position.CostBasis),
            totalValue,
            totalValue - netContributions,
            positions,
            BuildHistory(orderedTransactions));
    }

    private static List<HistoryPoint> BuildHistory(IEnumerable<PortfolioTransaction> transactions)
    {
        var history = new List<HistoryPoint>();
        var cash = 0m;
        var positions = new Dictionary<string, PositionState>(StringComparer.OrdinalIgnoreCase);

        foreach (var transaction in transactions)
        {
            switch (transaction.Type)
            {
                case "deposit":
                    cash += transaction.Amount;
                    break;
                case "withdrawal":
                    cash -= transaction.Amount;
                    break;
                case "buy":
                {
                    cash -= transaction.Quantity * transaction.UnitPrice;
                    var position = positions.GetValueOrDefault(transaction.Symbol!)
                        ?? new PositionState(transaction.Symbol!);
                    position.Quantity += transaction.Quantity;
                    position.CostBasis += transaction.Quantity * transaction.UnitPrice;
                    position.LastPrice = transaction.UnitPrice;
                    positions[transaction.Symbol!] = position;
                    break;
                }
                case "sell":
                {
                    cash += transaction.Quantity * transaction.UnitPrice;
                    var position = positions[transaction.Symbol!];
                    position.Quantity -= transaction.Quantity;
                    position.CostBasis -= position.CostBasis /
                        (position.Quantity + transaction.Quantity) * transaction.Quantity;
                    position.LastPrice = transaction.UnitPrice;
                    break;
                }
            }

            var value = cash + positions.Values.Sum(position => position.Quantity * position.LastPrice);
            history.Add(new HistoryPoint(transaction.OccurredAt, value));
        }

        return history;
    }
}

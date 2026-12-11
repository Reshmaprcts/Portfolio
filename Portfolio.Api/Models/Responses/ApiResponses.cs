using Portfolio.Api.Models.Portfolio;

namespace Portfolio.Api.Models.Responses;

public sealed record UserResponse(int Id, string Email, string DisplayName);
public sealed record AuthResponse(string Token, UserResponse User);
public sealed record WatchlistResponse(int Id, string Symbol, string CompanyName);
public sealed record TransactionResponse(
    int Id,
    string Type,
    string? Symbol,
    decimal Quantity,
    decimal UnitPrice,
    decimal Amount,
    DateTime OccurredAt);
public sealed record PositionResponse(
    string Symbol,
    decimal Quantity,
    decimal CostBasis,
    decimal LastPrice,
    decimal MarketValue);
public sealed record HistoryPoint(DateTime Date, decimal Value);
public sealed record DashboardResponse(
    decimal CashBalance,
    decimal InvestedValue,
    decimal TotalValue,
    decimal TotalGain,
    List<PositionResponse> Positions,
    List<HistoryPoint> History);

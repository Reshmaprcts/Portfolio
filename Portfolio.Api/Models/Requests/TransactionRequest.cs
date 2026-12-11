namespace Portfolio.Api.Models.Requests;

public sealed record TransactionRequest(
    string? Type,
    string? Symbol,
    decimal? Quantity,
    decimal? UnitPrice,
    decimal? Amount);

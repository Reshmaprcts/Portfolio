namespace Portfolio.Api.Models.Requests;

public sealed record WatchlistRequest(string? Symbol, string? CompanyName);

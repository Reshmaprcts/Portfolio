namespace Portfolio.Api.Models.Requests;

public sealed record SignupRequest(string? Email, string? Password, string? DisplayName);
public sealed record LoginRequest(string? Email, string? Password);

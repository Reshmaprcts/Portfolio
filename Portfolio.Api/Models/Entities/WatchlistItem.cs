namespace Portfolio.Api.Models.Entities;

public sealed class WatchlistItem
{
    public int Id { get; set; }
    public int UserId { get; set; }
    public required string Symbol { get; set; }
    public required string CompanyName { get; set; }
}

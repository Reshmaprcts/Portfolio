using Microsoft.EntityFrameworkCore;
using Portfolio.Api.Models.Entities;

namespace Portfolio.Api.Data;

public sealed class PortfolioDbContext(DbContextOptions<PortfolioDbContext> options) : DbContext(options)
{
    public DbSet<AppUser> Users => Set<AppUser>();
    public DbSet<WatchlistItem> WatchlistItems => Set<WatchlistItem>();
    public DbSet<PortfolioTransaction> Transactions => Set<PortfolioTransaction>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<AppUser>().HasIndex(user => user.Email).IsUnique();
        modelBuilder.Entity<WatchlistItem>()
            .HasIndex(item => new { item.UserId, item.Symbol }).IsUnique();
        modelBuilder.Entity<PortfolioTransaction>().HasIndex(transaction => new
        {
            transaction.UserId,
            transaction.OccurredAt
        });
    }
}

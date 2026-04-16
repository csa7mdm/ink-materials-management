using InkMaterials.Models;
using Microsoft.EntityFrameworkCore;

namespace InkMaterials.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<Material> Materials => Set<Material>();
    public DbSet<StockTransaction> StockTransactions => Set<StockTransaction>();
    public DbSet<User> Users => Set<User>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        // Material configuration
        modelBuilder.Entity<Material>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Name).IsRequired().HasMaxLength(200);
            entity.Property(e => e.Color).IsRequired().HasMaxLength(100);
            entity.Property(e => e.CurrentStock).IsRequired();
            entity.Property(e => e.MinimumRequiredStock).IsRequired();
            entity.HasIndex(e => e.Name);
            entity.HasIndex(e => e.IsActive);
        });

        // StockTransaction configuration
        modelBuilder.Entity<StockTransaction>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Quantity).IsRequired();
            entity.Property(e => e.TransactionType).IsRequired()
                  .HasConversion<string>();
            entity.Property(e => e.Notes).HasMaxLength(500);
            entity.HasOne(e => e.Material)
                  .WithMany(m => m.Transactions)
                  .HasForeignKey(e => e.MaterialId)
                  .OnDelete(DeleteBehavior.Restrict);
            entity.HasIndex(e => e.TransactionDate);
            entity.HasIndex(e => e.MaterialId);
        });

        // User configuration
        modelBuilder.Entity<User>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Username).IsRequired().HasMaxLength(100);
            entity.HasIndex(e => e.Username).IsUnique();
            entity.Property(e => e.PasswordHash).IsRequired();
            entity.Property(e => e.Role).IsRequired().HasMaxLength(50);
        });

        SeedData(modelBuilder);
    }

    // Pre-computed BCrypt hashes (work factor 11) — stable for EF Core model snapshots
    // Admin@123
    private const string AdminPasswordHash = "$2a$11$ww3iiLL3pA.4NzfTLD5.hOgcgfQzq50P.h8qqKNCg1/wDHzOZhQ06";
    // Operator@123
    private const string OperatorPasswordHash = "$2a$11$a8AfYvYA/Cv993cqpUwu0OGLK96LrmuZdvWHhGZIEmRq.NIPkoT8C";

    private static void SeedData(ModelBuilder modelBuilder)
    {
        // Seed users
        modelBuilder.Entity<User>().HasData(
            new User
            {
                Id = 1,
                Username = "admin",
                PasswordHash = AdminPasswordHash,
                Role = Roles.Admin,
                CreatedAt = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc)
            },
            new User
            {
                Id = 2,
                Username = "operator",
                PasswordHash = OperatorPasswordHash,
                Role = Roles.Operator,
                CreatedAt = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc)
            }
        );

        // Seed materials
        modelBuilder.Entity<Material>().HasData(
            new Material
            {
                Id = 1, Name = "Process Cyan", Color = "Cyan",
                CurrentStock = 150, MinimumRequiredStock = 50,
                CreatedAt = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc),
                UpdatedAt = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc)
            },
            new Material
            {
                Id = 2, Name = "Process Magenta", Color = "Magenta",
                CurrentStock = 120, MinimumRequiredStock = 50,
                CreatedAt = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc),
                UpdatedAt = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc)
            },
            new Material
            {
                Id = 3, Name = "Process Yellow", Color = "Yellow",
                CurrentStock = 200, MinimumRequiredStock = 50,
                CreatedAt = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc),
                UpdatedAt = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc)
            },
            new Material
            {
                Id = 4, Name = "Process Black", Color = "Black",
                CurrentStock = 30, MinimumRequiredStock = 60,
                CreatedAt = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc),
                UpdatedAt = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc)
            },
            new Material
            {
                Id = 5, Name = "PANTONE 185 C", Color = "Red",
                CurrentStock = 15, MinimumRequiredStock = 25,
                CreatedAt = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc),
                UpdatedAt = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc)
            }
        );
    }
}

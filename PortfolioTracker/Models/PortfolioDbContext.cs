using System;
using System.Collections.Generic;
using Microsoft.EntityFrameworkCore;
using Pomelo.EntityFrameworkCore.MySql.Scaffolding.Internal;

namespace PortfolioTracker.Models;

public partial class PortfolioDbContext : DbContext
{
    public PortfolioDbContext()
    {
    }

    public PortfolioDbContext(DbContextOptions<PortfolioDbContext> options)
        : base(options)
    {
    }

    public virtual DbSet<Emailverification> Emailverifications { get; set; }

    public virtual DbSet<Holding> Holdings { get; set; }

    public virtual DbSet<Investment> Investments { get; set; }

    public virtual DbSet<Twofactorcode> Twofactorcodes { get; set; }

    public virtual DbSet<User> Users { get; set; }

    public virtual DbSet<WatchlistItem> WatchlistItems { get; set; }

    protected override void OnConfiguring(DbContextOptionsBuilder optionsBuilder)
    {
        // Only configure if not already configured (e.g., from Program.cs)
        if (!optionsBuilder.IsConfigured)
        {
            // Fallback connection string if not configured elsewhere
            optionsBuilder.UseMySql("server=localhost;port=3306;database=portfoliodb;user=root;password=Zubaida@1712", Microsoft.EntityFrameworkCore.ServerVersion.Parse("8.0.29-mysql"));
        }
    }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder
            .UseCollation("utf8mb4_0900_ai_ci")
            .HasCharSet("utf8mb4");

        modelBuilder.Entity<Emailverification>(entity =>
        {
            entity.HasKey(e => e.Id).HasName("PRIMARY");

            entity.ToTable("emailverifications");

            entity.HasIndex(e => e.UserId, "UserId");

            entity.Property(e => e.Code).HasMaxLength(6);
            entity.Property(e => e.Expiration).HasColumnType("datetime");

            entity.HasOne(d => d.User).WithMany(p => p.Emailverifications)
                .HasForeignKey(d => d.UserId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("emailverifications_ibfk_1");
        });

        modelBuilder.Entity<Holding>(entity =>
        {
            entity.HasKey(e => e.Id).HasName("PRIMARY");

            entity.ToTable("holdings");

            entity.HasIndex(e => e.UserId, "UserId");

            entity.Property(e => e.AssetName).HasMaxLength(100);
            entity.Property(e => e.AssetType).HasMaxLength(50);
            entity.Property(e => e.AverageBuyPrice).HasPrecision(18, 2);
            entity.Property(e => e.CreatedAt)
                .HasDefaultValueSql("CURRENT_TIMESTAMP")
                .HasColumnType("datetime");
            entity.Property(e => e.Currency)
                .HasMaxLength(10)
                .HasDefaultValueSql("'USD'");
            entity.Property(e => e.Notes).HasColumnType("text");
            entity.Property(e => e.Quantity).HasPrecision(18, 4);

            entity.HasOne(d => d.User).WithMany(p => p.Holdings)
                .HasForeignKey(d => d.UserId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("holdings_ibfk_1");
        });

        modelBuilder.Entity<Investment>(entity =>
        {
            entity.HasKey(e => e.Id).HasName("PRIMARY");

            entity.ToTable("investments");

            entity.HasIndex(e => e.UserId, "UserId");

            entity.Property(e => e.AssetType)
                .HasMaxLength(20)
                .HasDefaultValueSql("'Stock'");
            entity.Property(e => e.BuyPrice).HasPrecision(18, 6);
            entity.Property(e => e.CreatedAt)
                .HasDefaultValueSql("CURRENT_TIMESTAMP")
                .HasColumnType("datetime");
            entity.Property(e => e.Currency)
                .HasMaxLength(10)
                .HasDefaultValueSql("'USD'");
            entity.Property(e => e.Notes).HasColumnType("text");
            entity.Property(e => e.Quantity).HasPrecision(18, 6);
            entity.Property(e => e.Ticker).HasMaxLength(20);
            entity.Property(e => e.Unit)
                .HasMaxLength(50)
                .HasDefaultValueSql("'Shares'")
                .UseCollation("utf8_general_ci")
                .HasCharSet("utf8mb3");
            entity.Property(e => e.UpdatedAt)
                .ValueGeneratedOnAddOrUpdate()
                .HasDefaultValueSql("CURRENT_TIMESTAMP")
                .HasColumnType("datetime");

            entity.HasOne(d => d.User).WithMany(p => p.Investments)
                .HasForeignKey(d => d.UserId)
                .HasConstraintName("investments_ibfk_1");
        });

        modelBuilder.Entity<Twofactorcode>(entity =>
        {
            entity.HasKey(e => e.Id).HasName("PRIMARY");

            entity.ToTable("twofactorcodes");

            entity.HasIndex(e => e.UserId, "UserId");

            entity.Property(e => e.Code).HasMaxLength(6);
            entity.Property(e => e.Expiration).HasColumnType("datetime");

            entity.HasOne(d => d.User).WithMany(p => p.Twofactorcodes)
                .HasForeignKey(d => d.UserId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("twofactorcodes_ibfk_1");
        });

        modelBuilder.Entity<User>(entity =>
        {
            entity.HasKey(e => e.Id).HasName("PRIMARY");

            entity.ToTable("users");

            entity.Property(e => e.Email).HasMaxLength(255);
            entity.Property(e => e.EmailVerified).HasDefaultValueSql("'0'");
            entity.Property(e => e.IsTwoFactorEnabled).HasDefaultValueSql("'0'");
            entity.Property(e => e.PasswordHash).HasMaxLength(255);
            entity.Property(e => e.PasswordResetToken).HasMaxLength(255);
            entity.Property(e => e.Provider)
                .HasMaxLength(50)
                .HasDefaultValueSql("'Local'");
            entity.Property(e => e.ResetTokenExpiry).HasColumnType("datetime");
            entity.Property(e => e.Role)
                .HasMaxLength(50)
                .HasDefaultValueSql("'User'")
                .UseCollation("utf8_general_ci")
                .HasCharSet("utf8mb3");
            entity.Property(e => e.Username).HasMaxLength(100);
        });

        modelBuilder.Entity<WatchlistItem>(entity =>
        {
            entity.HasKey(e => e.Id).HasName("PRIMARY");

            entity.ToTable("watchlist_items");

            entity.HasIndex(e => e.UserId, "UserId");

            entity.Property(e => e.AssetType).HasMaxLength(50);
            entity.Property(e => e.CreatedAt)
                .HasDefaultValueSql("CURRENT_TIMESTAMP")
                .HasColumnType("datetime");
            entity.Property(e => e.Ticker).HasMaxLength(10);

            entity.HasOne(d => d.User).WithMany(p => p.WatchlistItems)
                .HasForeignKey(d => d.UserId)
                .HasConstraintName("watchlist_items_ibfk_1");
        });

        OnModelCreatingPartial(modelBuilder);
    }

    partial void OnModelCreatingPartial(ModelBuilder modelBuilder);
}

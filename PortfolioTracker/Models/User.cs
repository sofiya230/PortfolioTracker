using System;
using System.Collections.Generic;

namespace PortfolioTracker.Models;

public partial class User
{
    public int Id { get; set; }

    public string Username { get; set; } = null!;

    public string Email { get; set; } = null!;

    public string? PasswordHash { get; set; }

    public string Role { get; set; } = null!;

    public string? PasswordResetToken { get; set; }

    public DateTime? ResetTokenExpiry { get; set; }

    public string? Provider { get; set; }

    public bool? EmailVerified { get; set; }

    public bool? IsTwoFactorEnabled { get; set; }

    public virtual ICollection<Emailverification> Emailverifications { get; set; } = new List<Emailverification>();

    public virtual ICollection<Holding> Holdings { get; set; } = new List<Holding>();

    public virtual ICollection<Investment> Investments { get; set; } = new List<Investment>();

    public virtual ICollection<Twofactorcode> Twofactorcodes { get; set; } = new List<Twofactorcode>();

    public virtual ICollection<WatchlistItem> WatchlistItems { get; set; } = new List<WatchlistItem>();
}

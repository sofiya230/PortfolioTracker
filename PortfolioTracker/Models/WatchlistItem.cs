using System;
using System.Collections.Generic;

namespace PortfolioTracker.Models;

public partial class WatchlistItem
{
    public int Id { get; set; }

    public int UserId { get; set; }

    public string Ticker { get; set; } = null!;

    public string AssetType { get; set; } = null!;

    public DateTime CreatedAt { get; set; }

    public virtual User User { get; set; } = null!;
}

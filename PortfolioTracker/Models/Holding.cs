using System;
using System.Collections.Generic;

namespace PortfolioTracker.Models;

public partial class Holding
{
    public int Id { get; set; }

    public int UserId { get; set; }

    public string AssetName { get; set; } = null!;

    public decimal Quantity { get; set; }

    public decimal AverageBuyPrice { get; set; }

    public string? Currency { get; set; }

    public string? Notes { get; set; }

    public DateTime? CreatedAt { get; set; }

    public string? AssetType { get; set; }

    public virtual User User { get; set; } = null!;
}

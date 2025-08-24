using System;
using System.Collections.Generic;

namespace PortfolioTracker.Models;

public partial class Investment
{
    public int Id { get; set; }

    public int UserId { get; set; }

    public string Ticker { get; set; } = null!;

    public decimal Quantity { get; set; }

    public decimal BuyPrice { get; set; }

    public DateOnly PurchaseDate { get; set; }

    public string? Currency { get; set; }

    public string? Notes { get; set; }

    public DateTime? CreatedAt { get; set; }

    public DateTime? UpdatedAt { get; set; }

    public string AssetType { get; set; } = null!;

    public string Unit { get; set; } = null!;

    public virtual User User { get; set; } = null!;
}

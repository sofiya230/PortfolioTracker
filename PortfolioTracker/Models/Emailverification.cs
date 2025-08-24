using System;
using System.Collections.Generic;

namespace PortfolioTracker.Models;

public partial class Emailverification
{
    public int Id { get; set; }

    public int UserId { get; set; }

    public string Code { get; set; } = null!;

    public DateTime Expiration { get; set; }

    public virtual User User { get; set; } = null!;
}

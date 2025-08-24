# PortfolioTracker

A portfolio management app I built to track my investments and learn full-stack development. It's got a .NET backend and React frontend - pretty much everything I wanted to learn in one project.

## What it does

- **Track investments** - stocks, ETFs, crypto, you name it
- **Real-time data** - gets live prices from Alpha Vantage
- **Charts and analytics** - see how your portfolio is performing
- **Two-factor auth** - keeps your data secure
- **Mobile-friendly** - works on all devices

## Tech stuff

### Backend (.NET 8)
- Entity Framework Core for the database
- JWT authentication
- Email verification system
- Alpha Vantage API integration

### Frontend (React)
- Built with Vite and Tailwind CSS
- Chart.js for all the graphs
- Responsive design that works everywhere

## Getting it running

### Backend setup
1. Go to the `PortfolioTracker` folder
2. Copy `appsettings.template.json` to `appsettings.json`
3. Put in your real database and API keys
4. Run `dotnet ef database update`
5. Start it with `dotnet run`

### Frontend setup
1. Go to the `Frontend` folder
2. Run `npm install`
3. Start it with `npm run dev`















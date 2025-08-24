# PortfolioTracker Frontend

This is the React frontend I built for my portfolio tracker app. It's where I learned modern React development and how to make really nice charts and dashboards.

## What I built

- **Dashboard** - shows your portfolio at a glance with live updates
- **Charts and graphs** - using Chart.js to visualize your investment data
- **Mobile-friendly** - works great on phones and tablets
- **Real-time data** - gets live stock prices from Alpha Vantage
- **User accounts** - secure login with two-factor authentication
- **Portfolio management** - add, edit, and track your investments

## Tech I used

- **React 18** - latest version with hooks and context
- **Vite** - super fast build tool
- **Tailwind CSS** - utility-first CSS framework
- **Chart.js** - for all the beautiful charts
- **React Router** - for navigation between pages
- **Axios** - for talking to the backend API

## Getting started

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start development server:
   ```bash
   npm run dev
   ```

3. Build for production:
   ```bash
   npm run build
   ```

## How I organized the code

```
src/
├── components/          # Reusable UI pieces
│   ├── charts/         # All the chart components
│   ├── common/         # Shared components
│   ├── holdings/       # Investment tracking stuff
│   └── layout/         # Navigation and page structure
├── contexts/           # Global state management
├── pages/              # Main page components
├── services/           # API calls to backend
└── App.jsx            # Main app component
```

## What I learned

Building this frontend taught me:
- How to structure a React app properly
- Working with external APIs and real-time data
- Making responsive designs that work everywhere
- State management with React Context
- Building interactive charts and dashboards
- Handling user authentication and protected routes

The app is fully responsive and works great on mobile devices. I spent a lot of time making sure the charts look good on small screens!

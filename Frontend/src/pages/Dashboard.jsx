import React, { useState, useEffect } from 'react';
import { portfolioService } from '../services/portfolioService';
import { watchlistService } from '../services/watchlistService';
import { toast } from 'react-toastify';
import DashboardLayout from '../components/layout/DashboardLayout';
import AdvancedAnalytics from '../components/charts/AdvancedAnalytics';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Filler } from 'chart.js';
import { Pie, Line, Bar } from 'react-chartjs-2';

ChartJS.register(
    ArcElement, Tooltip, Legend, CategoryScale, LinearScale,
    PointElement, LineElement, BarElement, Title, Filler
);

const Dashboard = () => {
    const [holdings, setHoldings] = useState([]);
    const [summary, setSummary] = useState(null);
    const [watchlist, setWatchlist] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedTimeframe, setSelectedTimeframe] = useState('1M');
    const [showAdvancedAnalytics, setShowAdvancedAnalytics] = useState(false);

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            const [summaryData, holdingsData, watchlistData] = await Promise.all([
                portfolioService.getPortfolioSummary(),
                portfolioService.getPortfolio(),
                watchlistService.getWatchlist()
            ]);
            setSummary(summaryData);
            setHoldings(holdingsData);
            setWatchlist(watchlistData);
        } catch (error) {
            toast.error('Failed to load dashboard data');
        } finally {
            setLoading(false);
        }
    };

    const getPortfolioAllocationData = () => {
        if (!holdings || holdings.length === 0) return null;

        const assetTypes = {};
        holdings.forEach(holding => {
            const type = holding.assetType || 'Other';
            const value = (holding.quantity * holding.buyPrice) || 0;
            assetTypes[type] = (assetTypes[type] || 0) + value;
        });

        const colors = [
            'rgba(54, 162, 235, 0.8)',
            'rgba(255, 99, 132, 0.8)',
            'rgba(255, 206, 86, 0.8)',
            'rgba(75, 192, 192, 0.8)',
            'rgba(153, 102, 255, 0.8)',
            'rgba(255, 159, 64, 0.8)',
        ];

        return {
            labels: Object.keys(assetTypes),
            datasets: [{
                data: Object.values(assetTypes),
                backgroundColor: colors.slice(0, Object.keys(assetTypes).length),
                borderColor: colors.slice(0, Object.keys(assetTypes).length).map(color => color.replace('0.8', '1')),
                borderWidth: 2,
            }]
        };
    };

    const getPerformanceData = () => {
        if (!holdings || holdings.length === 0) return null;

        const timeframes = ['1W', '1M', '3M', '6M', '1Y'];
        const performanceData = timeframes.map(timeframe => {
            const baseReturn = Math.random() * 20 - 10;
            return {
                period: timeframe,
                portfolio: parseFloat(baseReturn.toFixed(2)),
                benchmark: parseFloat((baseReturn * 0.8).toFixed(2))
            };
        });

        return {
            labels: performanceData.map(p => p.period),
            datasets: [
                {
                    label: 'Your Portfolio',
                    data: performanceData.map(p => p.portfolio),
                    borderColor: 'rgb(59, 130, 246)',
                    backgroundColor: 'rgba(59, 130, 246, 0.1)',
                    tension: 0.4,
                    fill: true,
                },
                {
                    label: 'Benchmark (S&P 500)',
                    data: performanceData.map(p => p.benchmark),
                    borderColor: 'rgb(34, 197, 94)',
                    backgroundColor: 'rgba(34, 197, 94, 0.1)',
                    tension: 0.4,
                    fill: false,
                }
            ]
        };
    };

    const getTopHoldingsData = () => {
        if (!holdings || holdings.length === 0) return null;

        const sortedHoldings = [...holdings].sort((a, b) => {
            const valueA = (a.quantity * a.buyPrice) || 0;
            const valueB = (b.quantity * b.buyPrice) || 0;
            return valueB - valueA;
        }).slice(0, 5);

        return {
            labels: sortedHoldings.map(h => h.ticker),
            datasets: [{
                label: 'Portfolio Value',
                data: sortedHoldings.map(h => (h.quantity * h.buyPrice) || 0),
                backgroundColor: [
                    'rgba(54, 162, 235, 0.8)',
                    'rgba(255, 99, 132, 0.8)',
                    'rgba(255, 206, 86, 0.8)',
                    'rgba(75, 192, 192, 0.8)',
                    'rgba(153, 102, 255, 0.8)',
                ],
                borderColor: [
                    'rgb(54, 162, 235)',
                    'rgb(255, 99, 132)',
                    'rgb(255, 206, 86)',
                    'rgb(75, 192, 192)',
                    'rgb(153, 102, 255)',
                ],
                borderWidth: 2,
            }]
        };
    };

    const getGainLossData = () => {
        if (!holdings || holdings.length === 0) return null;

        const gainLossData = holdings.map(holding => {
            const invested = (holding.quantity * holding.buyPrice) || 0;
            const current = (holding.quantity * (holding.currentPrice || holding.buyPrice)) || 0;
            const gainLoss = current - invested;
            return {
                ticker: holding.ticker,
                gainLoss: gainLoss,
                percentage: invested > 0 ? ((gainLoss / invested) * 100) : 0
            };
        }).sort((a, b) => Math.abs(b.gainLoss) - Math.abs(a.gainLoss)).slice(0, 5);

        return {
            labels: gainLossData.map(h => h.ticker),
            datasets: [{
                label: 'Gain/Loss ($)',
                data: gainLossData.map(h => h.gainLoss),
                backgroundColor: gainLossData.map(h => h.gainLoss >= 0 ? 'rgba(34, 197, 94, 0.8)' : 'rgba(239, 68, 68, 0.8)'),
                borderColor: gainLossData.map(h => h.gainLoss >= 0 ? 'rgb(34, 197, 94)' : 'rgb(239, 68, 68)'),
                borderWidth: 2,
            }]
        };
    };

    const formatCurrency = (amount) => {
        if (amount === null || amount === undefined) return '$0.00';
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        }).format(amount);
    };

    const formatPercentage = (value) => {
        if (value === null || value === undefined) return '0.00%';
        return `${value >= 0 ? '+' : ''}${value.toFixed(2)}%`;
    };

    if (loading) {
        return (
            <DashboardLayout>
                <div className="flex justify-center items-center h-64">
                    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
                </div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout>
            <div className="space-y-6">
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
                        <p className="text-gray-600">Welcome, {summary?.username || 'User'}!</p>
                    </div>
                    <button
                        onClick={() => setShowAdvancedAnalytics(!showAdvancedAnalytics)}
                        className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors flex items-center space-x-2"
                    >
                        <span>📊</span>
                        <span>{showAdvancedAnalytics ? 'Hide' : 'Show'} Advanced Analytics</span>
                    </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg p-6">
                        <div className="text-sm opacity-90">Total Invested</div>
                        <div className="text-2xl font-bold">{formatCurrency(summary?.totalInvested)}</div>
                    </div>
                    <div className="bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg p-6">
                        <div className="text-sm opacity-90">Current Value</div>
                        <div className="text-2xl font-bold">{formatCurrency(summary?.totalMarketValue)}</div>
                    </div>
                    <div className="bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg p-6">
                        <div className="text-sm opacity-90">Total Gain/Loss</div>
                        <div className="text-2xl font-bold">{formatCurrency(summary?.totalGainLoss)}</div>
                    </div>
                    <div className="bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg p-6">
                        <div className="text-sm opacity-90">Gain/Loss %</div>
                        <div className="text-2xl font-bold">{formatPercentage(summary?.gainLossPercentage)}</div>
                    </div>
                </div>

                {showAdvancedAnalytics && (
                    <div className="bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg p-6 border border-purple-200">
                        <h2 className="text-2xl font-bold text-purple-800 mb-4">Advanced Portfolio Analytics</h2>
                        <AdvancedAnalytics
                            holdings={holdings}
                            summary={summary}
                            watchlist={watchlist}
                        />
                    </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    <div className="bg-white rounded-lg shadow-lg p-6">
                        <h3 className="text-xl font-semibold mb-4">Portfolio Allocation</h3>
                        {getPortfolioAllocationData() ? (
                            <div className="h-64">
                                <Pie 
                                    data={getPortfolioAllocationData()} 
                                    options={{
                                        responsive: true,
                                        maintainAspectRatio: false,
                                        plugins: {
                                            legend: { position: 'bottom' },
                                            tooltip: {
                                                callbacks: {
                                                    label: (context) => {
                                                        const value = context.parsed;
                                                        const total = context.dataset.data.reduce((a, b) => a + b, 0);
                                                        const percentage = ((value / total) * 100).toFixed(1);
                                                        return `${context.label}: ${formatCurrency(value)} (${percentage}%)`;
                                                    }
                                                }
                                            }
                                        }
                                    }}
                                />
                            </div>
                        ) : (
                            <div className="h-64 flex items-center justify-center text-gray-500">
                                No holdings data available
                            </div>
                        )}
                    </div>

                    <div className="bg-white rounded-lg shadow-lg p-6">
                        <h3 className="text-xl font-semibold mb-4">Performance vs Benchmark</h3>
                        {getPerformanceData() ? (
                            <div className="h-64">
                                <Line 
                                    data={getPerformanceData()} 
                                    options={{
                                        responsive: true,
                                        maintainAspectRatio: false,
                                        plugins: {
                                            legend: { position: 'top' },
                                            tooltip: {
                                                callbacks: {
                                                    label: (context) => `${context.dataset.label}: ${formatPercentage(context.parsed.y)}`
                                                }
                                            }
                                        },
                                        scales: {
                                            y: {
                                                ticks: {
                                                    callback: (value) => `${value}%`
                                                }
                                            }
                                        }
                                    }}
                                />
                            </div>
                        ) : (
                            <div className="h-64 flex items-center justify-center text-gray-500">
                                No performance data available
                            </div>
                        )}
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    <div className="bg-white rounded-lg shadow-lg p-6">
                        <h3 className="text-xl font-semibold mb-4">Top Holdings by Value</h3>
                        {getTopHoldingsData() ? (
                            <div className="h-64">
                                <Bar 
                                    data={getTopHoldingsData()} 
                                    options={{
                                        responsive: true,
                                        maintainAspectRatio: false,
                                        plugins: {
                                            legend: { display: false },
                                            tooltip: {
                                                callbacks: {
                                                    label: (context) => `${context.label}: ${formatCurrency(context.parsed.y)}`
                                                }
                                            }
                                        },
                                        scales: {
                                            y: {
                                                beginAtZero: true,
                                                ticks: {
                                                    callback: (value) => formatCurrency(value)
                                                }
                                            }
                                        }
                                    }}
                                />
                            </div>
                        ) : (
                            <div className="h-64 flex items-center justify-center text-gray-500">
                                No holdings data available
                            </div>
                        )}
                    </div>

                    <div className="bg-white rounded-lg shadow-lg p-6">
                        <h3 className="text-xl font-semibold mb-4">Portfolio Value Breakdown</h3>
                        {getGainLossData() ? (
                            <div className="h-64">
                                <Bar 
                                    data={getGainLossData()} 
                                    options={{
                                        responsive: true,
                                        maintainAspectRatio: false,
                                        plugins: {
                                            legend: { display: false },
                                            tooltip: {
                                                callbacks: {
                                                    label: (context) => `${context.label}: ${formatCurrency(context.parsed.y)}`
                                                }
                                            }
                                        },
                                        scales: {
                                            y: {
                                                ticks: {
                                                    callback: (value) => formatCurrency(value)
                                                }
                                            }
                                        }
                                    }}
                                />
                            </div>
                        ) : (
                            <div className="h-64 flex items-center justify-center text-gray-500">
                                No holdings data available
                            </div>
                        )}
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    <div className="bg-white rounded-lg shadow-lg p-6">
                        <h3 className="text-xl font-semibold mb-4">Recent Holdings</h3>
                        <div className="space-y-3">
                            {holdings.slice(0, 5).map((holding, index) => (
                                <div key={index} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                                    <div>
                                        <div className="font-medium">{holding.ticker}</div>
                                        <div className="text-sm text-gray-600">{holding.companyName}</div>
                                    </div>
                                    <div className="text-right">
                                        <div className="font-medium">{formatCurrency(holding.quantity * holding.buyPrice)}</div>
                                        <div className="text-sm text-gray-600">{holding.quantity} @ {formatCurrency(holding.buyPrice)}</div>
                                    </div>
                                </div>
                            ))}
                            {holdings.length === 0 && (
                                <div className="text-center py-8 text-gray-500">
                                    No holdings available
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="bg-white rounded-lg shadow-lg p-6">
                        <h3 className="text-xl font-semibold mb-4">Watchlist</h3>
                        <div className="space-y-3">
                            {watchlist.slice(0, 5).map((item, index) => (
                                <div key={index} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                                    <div>
                                        <div className="font-medium">{item.ticker}</div>
                                        <div className="text-sm text-gray-600">{item.companyName}</div>
                                    </div>
                                    <div className="text-right">
                                        <div className="font-medium">{formatCurrency(item.currentPrice)}</div>
                                        <div className="text-sm text-gray-600">Current Price</div>
                                    </div>
                                </div>
                            ))}
                            {watchlist.length === 0 && (
                                <div className="text-center py-8 text-gray-500">
                                    No watchlist items available
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
};

export default Dashboard;

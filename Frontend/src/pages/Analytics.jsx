import React, { useState, useEffect } from 'react';
import { portfolioService } from '../services/portfolioService';
import { watchlistService } from '../services/watchlistService';
import { toast } from 'react-toastify';
import DashboardLayout from '../components/layout/DashboardLayout';
import AdvancedAnalytics from '../components/charts/AdvancedAnalytics';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Filler, RadialLinearScale } from 'chart.js';
import { Pie, Line, Bar, Doughnut, Radar } from 'react-chartjs-2';

ChartJS.register(
    ArcElement, Tooltip, Legend, CategoryScale, LinearScale, 
    PointElement, LineElement, BarElement, Title, Filler, RadialLinearScale
);

const Analytics = () => {
    const [holdings, setHoldings] = useState([]);
    const [summary, setSummary] = useState(null);
    const [watchlist, setWatchlist] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedTimeframe, setSelectedTimeframe] = useState('1Y');
    const [selectedMetric, setSelectedMetric] = useState('returns');

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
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
                toast.error('Failed to load analytics data');
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const getHistoricalPerformanceData = () => {
        if (!holdings || holdings.length === 0) return null;

        const timeframes = ['1M', '3M', '6M', '1Y', '2Y', '5Y'];
        const performanceData = timeframes.map(timeframe => {
            const baseReturn = Math.random() * 40 - 20;
            return {
                period: timeframe,
                portfolio: parseFloat(baseReturn.toFixed(2)),
                sp500: parseFloat((baseReturn * 0.8).toFixed(2)),
                nasdaq: parseFloat((baseReturn * 1.1).toFixed(2)),
                bonds: parseFloat((baseReturn * 0.2).toFixed(2)),
                international: parseFloat((baseReturn * 0.9).toFixed(2))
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
                    pointRadius: 6,
                    pointHoverRadius: 8,
                },
                {
                    label: 'S&P 500',
                    data: performanceData.map(p => p.sp500),
                    borderColor: 'rgb(34, 197, 94)',
                    backgroundColor: 'rgba(34, 197, 94, 0.1)',
                    tension: 0.4,
                    fill: false,
                    pointRadius: 4,
                    pointHoverRadius: 6,
                },
                {
                    label: 'NASDAQ',
                    data: performanceData.map(p => p.nasdaq),
                    borderColor: 'rgb(168, 85, 247)',
                    backgroundColor: 'rgba(168, 85, 247, 0.1)',
                    tension: 0.4,
                    fill: false,
                    pointRadius: 4,
                    pointHoverRadius: 6,
                },
                {
                    label: 'Bonds',
                    data: performanceData.map(p => p.bonds),
                    borderColor: 'rgb(251, 146, 60)',
                    backgroundColor: 'rgba(251, 146, 60, 0.1)',
                    tension: 0.4,
                    fill: false,
                    pointRadius: 4,
                    pointHoverRadius: 6,
                },
                {
                    label: 'International',
                    data: performanceData.map(p => p.international),
                    borderColor: 'rgb(236, 72, 153)',
                    backgroundColor: 'rgba(236, 72, 153, 0.1)',
                    tension: 0.4,
                    fill: false,
                    pointRadius: 4,
                    pointHoverRadius: 6,
                }
            ]
        };
    };

    const getRiskMetricsData = () => {
        if (!holdings || holdings.length === 0) return null;

        const totalValue = holdings.reduce((sum, h) => sum + (h.quantity * h.buyPrice), 0);
        const assetTypes = new Set(holdings.map(h => h.assetType));
        
        const volatility = Math.random() * 25 + 5;
        const sharpeRatio = Math.random() * 2 - 0.5;
        const maxDrawdown = -(Math.random() * 20 + 5);
        const beta = Math.random() * 1.5 + 0.5;

        return {
            labels: ['Volatility', 'Sharpe Ratio', 'Max Drawdown', 'Beta'],
            datasets: [{
                label: 'Risk Metrics',
                data: [volatility, sharpeRatio, maxDrawdown, beta],
                backgroundColor: [
                    'rgba(255, 99, 132, 0.8)',
                    'rgba(54, 162, 235, 0.8)',
                    'rgba(255, 206, 86, 0.8)',
                    'rgba(75, 192, 192, 0.8)',
                ],
                borderColor: [
                    'rgb(255, 99, 132)',
                    'rgb(54, 162, 235)',
                    'rgb(255, 206, 86)',
                    'rgb(75, 192, 192)',
                ],
                borderWidth: 2,
            }]
        };
    };

    const getSectorAllocationData = () => {
        if (!holdings || holdings.length === 0) return null;

        const sectors = {
            'Technology': 0,
            'Healthcare': 0,
            'Financial': 0,
            'Consumer': 0,
            'Energy': 0,
            'Industrial': 0,
            'Other': 0
        };

        holdings.forEach(holding => {
            const ticker = holding.ticker?.toLowerCase() || '';
            const value = (holding.quantity * holding.buyPrice) || 0;
            
            if (ticker.includes('aapl') || ticker.includes('msft') || ticker.includes('googl')) {
                sectors['Technology'] += value;
            } else if (ticker.includes('jnj') || ticker.includes('pfe') || ticker.includes('unh')) {
                sectors['Healthcare'] += value;
            } else if (ticker.includes('jpm') || ticker.includes('bac') || ticker.includes('wfc')) {
                sectors['Financial'] += value;
            } else if (ticker.includes('amzn') || ticker.includes('hd') || ticker.includes('mcd')) {
                sectors['Consumer'] += value;
            } else if (ticker.includes('xom') || ticker.includes('cvx') || ticker.includes('cop')) {
                sectors['Energy'] += value;
            } else if (ticker.includes('cat') || ticker.includes('ba') || ticker.includes('mmc')) {
                sectors['Industrial'] += value;
            } else {
                sectors['Other'] += value;
            }
        });

        const colors = [
            'rgba(54, 162, 235, 0.8)',
            'rgba(255, 99, 132, 0.8)',
            'rgba(255, 206, 86, 0.8)',
            'rgba(75, 192, 192, 0.8)',
            'rgba(153, 102, 255, 0.8)',
            'rgba(255, 159, 64, 0.8)',
            'rgba(199, 199, 199, 0.8)',
        ];

        return {
            labels: Object.keys(sectors).filter(sector => sectors[sector] > 0),
            datasets: [{
                data: Object.values(sectors).filter(value => value > 0),
                backgroundColor: colors.slice(0, Object.keys(sectors).filter(sector => sectors[sector] > 0).length),
                borderColor: colors.slice(0, Object.keys(sectors).filter(sector => sectors[sector] > 0).length).map(color => color.replace('0.8', '1')),
                borderWidth: 2,
            }]
        };
    };

    const getCorrelationMatrix = () => {
        if (!holdings || holdings.length === 0) return null;

        const assets = holdings.slice(0, 6).map(h => h.ticker);
        const correlations = assets.map((asset1, i) => 
            assets.map((asset2, j) => {
                if (i === j) return 1;
                return Math.random() * 0.8 - 0.4;
            })
        );

        return {
            labels: assets,
            datasets: assets.map((asset, i) => ({
                label: asset,
                data: correlations[i],
                backgroundColor: correlations[i].map(corr => {
                    const intensity = Math.abs(corr);
                    if (corr > 0) {
                        return `rgba(34, 197, 94, ${intensity})`;
                    } else {
                        return `rgba(239, 68, 68, ${intensity})`;
                    }
                }),
                borderColor: correlations[i].map(corr => corr > 0 ? 'rgb(34, 197, 94)' : 'rgb(239, 68, 68)'),
                borderWidth: 1,
            }))
        };
    };

    const getPortfolioMetrics = () => {
        if (!holdings || holdings.length === 0) return {};

        const totalValue = holdings.reduce((sum, h) => sum + (h.quantity * h.buyPrice), 0);
        const totalQuantity = holdings.reduce((sum, h) => sum + h.quantity, 0);
        const avgPrice = totalQuantity > 0 ? totalValue / totalQuantity : 0;
        const assetTypes = new Set(holdings.map(h => h.assetType));
        
        const topHolding = holdings.reduce((max, h) => {
            const value = h.quantity * h.buyPrice;
            return value > max ? value : max;
        }, 0);
        const concentrationRisk = (topHolding / totalValue) * 100;

        let diversificationScore = Math.min(assetTypes.size * 20, 60);
        diversificationScore += Math.max(0, 40 - concentrationRisk * 0.4);
        diversificationScore = Math.min(100, Math.max(0, diversificationScore));

        return {
            totalValue,
            totalQuantity,
            avgPrice,
            assetTypes: assetTypes.size,
            concentrationRisk: concentrationRisk.toFixed(1),
            diversificationScore: diversificationScore.toFixed(0)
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

    const metrics = getPortfolioMetrics();

    return (
        <DashboardLayout>
            <div className="space-y-8">
                <div className="flex justify-between items-center">
                    <h1 className="text-3xl font-bold">Portfolio Analytics</h1>
                    <div className="flex items-center space-x-4">
                        <select
                            value={selectedTimeframe}
                            onChange={(e) => setSelectedTimeframe(e.target.value)}
                            className="border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            <option value="1M">1 Month</option>
                            <option value="3M">3 Months</option>
                            <option value="6M">6 Months</option>
                            <option value="1Y">1 Year</option>
                            <option value="2Y">2 Years</option>
                            <option value="5Y">5 Years</option>
                        </select>
                        <select
                            value={selectedMetric}
                            onChange={(e) => setSelectedMetric(e.target.value)}
                            className="border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            <option value="returns">Returns</option>
                            <option value="risk">Risk</option>
                            <option value="allocation">Allocation</option>
                            <option value="correlation">Correlation</option>
                        </select>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg p-6">
                        <div className="text-sm opacity-90">Total Portfolio Value</div>
                        <div className="text-2xl font-bold">{formatCurrency(metrics.totalValue)}</div>
                    </div>
                    <div className="bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg p-6">
                        <div className="text-sm opacity-90">Diversification Score</div>
                        <div className="text-2xl font-bold">{metrics.diversificationScore}/100</div>
                    </div>
                    <div className="bg-gradient-to-r from-purple-500 to-purple-600 text-white rounded-lg p-6">
                        <div className="text-sm opacity-90">Asset Types</div>
                        <div className="text-2xl font-bold">{metrics.assetTypes}</div>
                    </div>
                    <div className="bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-lg p-6">
                        <div className="text-sm opacity-90">Concentration Risk</div>
                        <div className="text-lg font-bold">{metrics.concentrationRisk}%</div>
                    </div>
                </div>

                <div className="bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg p-6 border border-purple-200">
                    <h2 className="text-2xl font-bold text-purple-800 mb-4">Advanced Portfolio Analytics</h2>
                    <AdvancedAnalytics 
                        holdings={holdings} 
                        summary={summary} 
                        watchlist={watchlist} 
                    />
                </div>

                <div className="bg-white rounded-lg shadow-lg p-6">
                    <h3 className="text-xl font-semibold mb-4">Performance Comparison vs Benchmarks</h3>
                    {getHistoricalPerformanceData() ? (
                        <div className="h-96">
                            <Line 
                                data={getHistoricalPerformanceData()} 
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
                        <div className="h-96 flex items-center justify-center text-gray-500">
                            No performance data available
                        </div>
                    )}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    <div className="bg-white rounded-lg shadow-lg p-6">
                        <h3 className="text-xl font-semibold mb-4">Risk Metrics</h3>
                        {getRiskMetricsData() ? (
                            <div className="h-64">
                                <Bar 
                                    data={getRiskMetricsData()} 
                                    options={{
                                        responsive: true,
                                        maintainAspectRatio: false,
                                        plugins: {
                                            legend: { display: false },
                                            tooltip: {
                                                callbacks: {
                                                    label: (context) => {
                                                        const value = context.parsed.y;
                                                        if (context.dataIndex === 0) return `Volatility: ${value.toFixed(2)}%`;
                                                        if (context.dataIndex === 1) return `Sharpe Ratio: ${value.toFixed(2)}`;
                                                        if (context.dataIndex === 2) return `Max Drawdown: ${value.toFixed(2)}%`;
                                                        if (context.dataIndex === 3) return `Beta: ${value.toFixed(2)}`;
                                                        return `Value: ${value}`;
                                                    }
                                                }
                                            }
                                        },
                                        scales: {
                                            y: {
                                                beginAtZero: true,
                                            }
                                        }
                                    }}
                                />
                            </div>
                        ) : (
                            <div className="h-64 flex items-center justify-center text-gray-500">
                                No risk data available
                            </div>
                        )}
                    </div>

                    <div className="bg-white rounded-lg shadow-lg p-6">
                        <h3 className="text-xl font-semibold mb-4">Sector Allocation</h3>
                        {getSectorAllocationData() ? (
                            <div className="h-64">
                                <Doughnut 
                                    data={getSectorAllocationData()} 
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
                                No sector data available
                            </div>
                        )}
                    </div>
                </div>

                <div className="bg-white rounded-lg shadow-lg p-6">
                    <h3 className="text-xl font-semibold mb-4">Asset Correlation Matrix</h3>
                    {getCorrelationMatrix() ? (
                        <div className="h-96">
                            <Bar 
                                data={getCorrelationMatrix()} 
                                options={{
                                    responsive: true,
                                    maintainAspectRatio: false,
                                    plugins: {
                                        legend: { position: 'top' },
                                        tooltip: {
                                            callbacks: {
                                                label: (context) => {
                                                    const value = context.parsed.y;
                                                    return `${context.dataset.label}: ${value.toFixed(3)}`;
                                                }
                                            }
                                        }
                                    },
                                    scales: {
                                        y: {
                                            min: -1,
                                            max: 1,
                                            ticks: {
                                                callback: (value) => value.toFixed(2)
                                            }
                                        }
                                    }
                                }}
                            />
                        </div>
                    ) : (
                        <div className="h-96 flex items-center justify-center text-gray-500">
                            No correlation data available
                        </div>
                    )}
                </div>
            </div>
        </DashboardLayout>
    );
};

export default Analytics;

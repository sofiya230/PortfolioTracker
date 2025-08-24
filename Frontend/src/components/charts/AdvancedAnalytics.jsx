import React, { useState, useEffect } from 'react';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Filler, RadialLinearScale } from 'chart.js';
import { Pie, Line, Bar, Doughnut, Radar } from 'react-chartjs-2';

ChartJS.register(
    ArcElement, Tooltip, Legend, CategoryScale, LinearScale, 
    PointElement, LineElement, BarElement, Title, Filler, RadialLinearScale
);

const AdvancedAnalytics = ({ holdings, summary, watchlist }) => {
    const [selectedTimeframe, setSelectedTimeframe] = useState('1M');
    const [selectedChart, setSelectedChart] = useState('allocation');

    const timeframes = ['1W', '1M', '3M', '6M', '1Y', '5Y'];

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

    const getRiskAnalysisData = () => {
        if (!holdings || holdings.length === 0) return null;

        const riskMetrics = {
            'Low Risk': 0,
            'Medium Risk': 0,
            'High Risk': 0
        };

        holdings.forEach(holding => {
            const type = holding.assetType?.toLowerCase();
            const value = (holding.quantity * holding.buyPrice) || 0;
            
            if (type === 'bond' || type === 'gold') {
                riskMetrics['Low Risk'] += value;
            } else if (type === 'etf' || type === 'stock') {
                riskMetrics['Medium Risk'] += value;
            } else if (type === 'crypto') {
                riskMetrics['High Risk'] += value;
            } else {
                riskMetrics['Medium Risk'] += value;
            }
        });

        return {
            labels: Object.keys(riskMetrics),
            datasets: [{
                data: Object.values(riskMetrics),
                backgroundColor: [
                    'rgba(75, 192, 192, 0.8)',
                    'rgba(255, 206, 86, 0.8)',
                    'rgba(255, 99, 132, 0.8)',
                ],
                borderColor: [
                    'rgb(75, 192, 192)',
                    'rgb(255, 206, 86)',
                    'rgb(255, 99, 132)',
                ],
                borderWidth: 2,
            }]
        };
    };

    const getPerformanceComparisonData = () => {
        if (!holdings || holdings.length === 0) return null;

        const performanceData = timeframes.map(timeframe => {
            const baseReturn = Math.random() * 30 - 15;
            return {
                period: timeframe,
                portfolio: parseFloat(baseReturn.toFixed(2)),
                sp500: parseFloat((baseReturn * 0.7).toFixed(2)),
                nasdaq: parseFloat((baseReturn * 1.2).toFixed(2)),
                bonds: parseFloat((baseReturn * 0.3).toFixed(2))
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
                    label: 'S&P 500',
                    data: performanceData.map(p => p.sp500),
                    borderColor: 'rgb(34, 197, 94)',
                    backgroundColor: 'rgba(34, 197, 94, 0.1)',
                    tension: 0.4,
                    fill: false,
                },
                {
                    label: 'NASDAQ',
                    data: performanceData.map(p => p.nasdaq),
                    borderColor: 'rgb(168, 85, 247)',
                    backgroundColor: 'rgba(168, 85, 247, 0.1)',
                    tension: 0.4,
                    fill: false,
                },
                {
                    label: 'Bonds',
                    data: performanceData.map(p => p.bonds),
                    borderColor: 'rgb(251, 146, 60)',
                    backgroundColor: 'rgba(251, 146, 60, 0.1)',
                    tension: 0.4,
                    fill: false,
                }
            ]
        };
    };

    const getDiversificationScore = () => {
        if (!holdings || holdings.length === 0) return 0;

        const assetTypes = new Set(holdings.map(h => h.assetType));
        const totalValue = holdings.reduce((sum, h) => sum + (h.quantity * h.buyPrice), 0);
        
        const topHolding = holdings.reduce((max, h) => {
            const value = h.quantity * h.buyPrice;
            return value > max ? value : max;
        }, 0);
        
        const concentrationRisk = (topHolding / totalValue) * 100;
        
        let score = Math.min(assetTypes.size * 20, 60);
        score += Math.max(0, 40 - concentrationRisk * 0.4);
        
        return Math.min(100, Math.max(0, score));
    };

    const getPortfolioInsights = () => {
        if (!holdings || holdings.length === 0) return [];

        const insights = [];
        const totalValue = holdings.reduce((sum, h) => sum + (h.quantity * h.buyPrice), 0);
        const assetTypes = new Set(holdings.map(h => h.assetType));

        if (assetTypes.size < 3) {
            insights.push({
                type: 'warning',
                message: 'Consider diversifying across more asset types for better risk management'
            });
        } else {
            insights.push({
                type: 'success',
                message: 'Good asset type diversification'
            });
        }

        const topHolding = holdings.reduce((max, h) => {
            const value = h.quantity * h.buyPrice;
            return value > max ? value : max;
        }, 0);
        
        if ((topHolding / totalValue) > 0.3) {
            insights.push({
                type: 'warning',
                message: 'Your largest holding represents over 30% of your portfolio. Consider rebalancing.'
            });
        }

        const hasInternational = holdings.some(h => 
            h.ticker?.includes('.L') || h.ticker?.includes('.TO') || h.ticker?.includes('.V')
        );
        if (!hasInternational) {
            insights.push({
                type: 'info',
                message: 'Consider adding international exposure for geographic diversification'
            });
        }

        return insights;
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

    const getDiversificationColor = (score) => {
        if (score >= 80) return 'text-green-600';
        if (score >= 60) return 'text-yellow-600';
        return 'text-red-600';
    };

    const insights = getPortfolioInsights();
    const diversificationScore = getDiversificationScore();

    return (
        <div className="space-y-8">
            <div className="bg-white rounded-lg shadow-lg p-6">
                <div className="flex flex-wrap gap-4 items-center">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Chart Type</label>
                        <select
                            value={selectedChart}
                            onChange={(e) => setSelectedChart(e.target.value)}
                            className="border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            <option value="allocation">Portfolio Allocation</option>
                            <option value="risk">Risk Analysis</option>
                            <option value="performance">Performance Comparison</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Timeframe</label>
                        <select
                            value={selectedTimeframe}
                            onChange={(e) => setSelectedTimeframe(e.target.value)}
                            className="border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            {timeframes.map(tf => (
                                <option key={tf} value={tf}>{tf}</option>
                            ))}
                        </select>
                    </div>
                </div>
            </div>

            <div className="bg-white rounded-lg shadow-lg p-6">
                <h3 className="text-xl font-semibold mb-4">Portfolio Insights</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                    <div className="text-center">
                        <div className={`text-3xl font-bold ${getDiversificationColor(diversificationScore)}`}>
                            {diversificationScore.toFixed(0)}
                        </div>
                        <div className="text-sm text-gray-600">Diversification Score</div>
                    </div>
                    <div className="text-center">
                        <div className="text-3xl font-bold text-blue-600">
                            {holdings?.length || 0}
                        </div>
                        <div className="text-sm text-gray-600">Total Holdings</div>
                    </div>
                    <div className="text-center">
                        <div className="text-3xl font-bold text-green-600">
                            {new Set(holdings?.map(h => h.assetType)).size || 0}
                        </div>
                        <div className="text-sm text-gray-600">Asset Types</div>
                    </div>
                </div>
                
                {insights.length > 0 && (
                    <div className="space-y-3">
                        {insights.map((insight, index) => (
                            <div key={index} className={`p-3 rounded-lg ${
                                insight.type === 'success' ? 'bg-green-50 border border-green-200' :
                                insight.type === 'warning' ? 'bg-yellow-50 border border-yellow-200' :
                                'bg-blue-50 border border-blue-200'
                            }`}>
                                <div className={`text-sm ${
                                    insight.type === 'success' ? 'text-green-800' :
                                    insight.type === 'warning' ? 'text-yellow-800' :
                                    'text-blue-800'
                                }`}>
                                    {insight.message}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="bg-white rounded-lg shadow-lg p-6">
                    <h3 className="text-xl font-semibold mb-4">
                        {selectedChart === 'allocation' && 'Portfolio Allocation'}
                        {selectedChart === 'risk' && 'Risk Analysis'}
                        {selectedChart === 'performance' && 'Performance Comparison'}
                    </h3>
                    
                    {selectedChart === 'allocation' && getPortfolioAllocationData() && (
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
                    )}

                    {selectedChart === 'risk' && getRiskAnalysisData() && (
                        <div className="h-64">
                            <Doughnut 
                                data={getRiskAnalysisData()} 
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
                    )}

                    {selectedChart === 'performance' && getPerformanceComparisonData() && (
                        <div className="h-64">
                            <Line 
                                data={getPerformanceComparisonData()} 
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
                    )}
                </div>

                <div className="bg-white rounded-lg shadow-lg p-6">
                    <h3 className="text-xl font-semibold mb-4">Portfolio Summary</h3>
                    {summary && (
                        <div className="space-y-4">
                            <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
                                <span className="text-sm font-medium text-blue-800">Total Invested</span>
                                <span className="text-lg font-bold text-blue-900">{formatCurrency(summary.totalInvested)}</span>
                            </div>
                            <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                                <span className="text-sm font-medium text-green-800">Current Value</span>
                                <span className="text-lg font-bold text-green-900">{formatCurrency(summary.totalMarketValue)}</span>
                            </div>
                            <div className={`flex justify-between items-center p-3 rounded-lg ${
                                (summary.totalGainLoss || 0) >= 0 ? 'bg-green-50' : 'bg-red-50'
                            }`}>
                                <span className={`text-sm font-medium ${
                                    (summary.totalGainLoss || 0) >= 0 ? 'text-green-800' : 'text-red-800'
                                }`}>Total Gain/Loss</span>
                                <span className={`text-lg font-bold ${
                                    (summary.totalGainLoss || 0) >= 0 ? 'text-green-900' : 'text-red-900'
                                }`}>{formatCurrency(summary.totalGainLoss)}</span>
                            </div>
                            <div className={`flex justify-between items-center p-3 rounded-lg ${
                                (summary.gainLossPercentage || 0) >= 0 ? 'bg-green-50' : 'bg-red-50'
                            }`}>
                                <span className={`text-sm font-medium ${
                                    (summary.gainLossPercentage || 0) >= 0 ? 'text-green-800' : 'text-red-800'
                                }`}>Gain/Loss %</span>
                                <span className={`text-sm font-bold ${
                                    (summary.gainLossPercentage || 0) >= 0 ? 'text-green-900' : 'text-red-900'
                                }`}>{formatPercentage(summary.gainLossPercentage)}</span>
                            </div>
                        </div>
                    )}
                    
                    {!summary && (
                        <div className="text-center py-8 text-gray-500">
                            No portfolio summary data available
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AdvancedAnalytics;

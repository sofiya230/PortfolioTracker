import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { holdingsService } from '../../services/holdingsService';
import { toast } from 'react-toastify';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Filler } from 'chart.js';
import { Pie, Line, Bar } from 'react-chartjs-2';

ChartJS.register(
    ArcElement, Tooltip, Legend, CategoryScale, LinearScale, 
    PointElement, LineElement, BarElement, Title, Filler
);

const HoldingsList = () => {
    const [holdings, setHoldings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');
    const [sortBy, setSortBy] = useState('value');
    const [sortOrder, setSortOrder] = useState('desc');
    const navigate = useNavigate();

    useEffect(() => {
        fetchHoldings();
    }, []);

    const fetchHoldings = async () => {
        try {
            setLoading(true);
            const data = await holdingsService.getHoldings();
            setHoldings(data);
        } catch (error) {
            toast.error('Failed to fetch holdings');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this holding?')) {
            try {
                await holdingsService.deleteHolding(id);
                toast.success('Holding deleted successfully');
                fetchHoldings();
            } catch (error) {
                toast.error('Failed to delete holding');
            }
        }
    };

    const filteredAndSortedHoldings = holdings
        .filter(holding => {
            if (filter === 'all') return true;
            return holding.assetType?.toLowerCase() === filter.toLowerCase();
        })
        .sort((a, b) => {
            let aValue, bValue;
            
            switch (sortBy) {
                case 'value':
                    aValue = (a.quantity * a.buyPrice) || 0;
                    bValue = (b.quantity * b.buyPrice) || 0;
                    break;
                case 'ticker':
                    aValue = a.ticker?.toLowerCase() || '';
                    bValue = b.ticker?.toLowerCase() || '';
                    break;
                case 'quantity':
                    aValue = a.quantity || 0;
                    bValue = b.quantity || 0;
                    break;
                case 'price':
                    aValue = a.buyPrice || 0;
                    bValue = b.buyPrice || 0;
                    break;
                case 'date':
                    aValue = new Date(a.purchaseDate || 0);
                    bValue = new Date(b.purchaseDate || 0);
                    break;
                default:
                    aValue = 0;
                    bValue = 0;
            }

            if (sortOrder === 'asc') {
                return aValue > bValue ? 1 : -1;
            } else {
                return aValue < bValue ? 1 : -1;
            }
        });

    const getAssetTypeDistribution = () => {
        const distribution = {};
        holdings.forEach(holding => {
            const type = holding.assetType || 'Other';
            const value = (holding.quantity * holding.buyPrice) || 0;
            distribution[type] = (distribution[type] || 0) + value;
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
            labels: Object.keys(distribution),
            datasets: [{
                data: Object.values(distribution),
                backgroundColor: colors.slice(0, Object.keys(distribution).length),
                borderColor: colors.slice(0, Object.keys(distribution).length).map(color => color.replace('0.8', '1')),
                borderWidth: 2,
            }]
        };
    };

    const getTopHoldingsChart = () => {
        const topHoldings = [...holdings]
            .sort((a, b) => (b.quantity * b.buyPrice) - (a.quantity * a.buyPrice))
            .slice(0, 8);

        return {
            labels: topHoldings.map(h => h.ticker),
            datasets: [{
                label: 'Portfolio Value ($)',
                data: topHoldings.map(h => (h.quantity * h.buyPrice)),
                backgroundColor: 'rgba(54, 162, 235, 0.8)',
                borderColor: 'rgb(54, 162, 235)',
                borderWidth: 1,
            }]
        };
    };

    const getPortfolioMetrics = () => {
        const totalValue = holdings.reduce((sum, h) => sum + (h.quantity * h.buyPrice), 0);
        const totalQuantity = holdings.reduce((sum, h) => sum + h.quantity, 0);
        const avgPrice = totalQuantity > 0 ? totalValue / totalQuantity : 0;
        const assetTypes = [...new Set(holdings.map(h => h.assetType))].length;

        return { totalValue, totalQuantity, avgPrice, assetTypes };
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

    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        return new Date(dateString).toLocaleDateString();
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
            <div className="space-y-6">
                <div className="flex justify-between items-center">
                    <h1 className="text-3xl font-bold">Holdings</h1>
                    <Link
                        to="/holdings/add"
                        className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                    >
                        Add New Holding
                    </Link>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg p-6">
                        <div className="text-sm opacity-90">Total Portfolio Value</div>
                        <div className="text-2xl font-bold">{formatCurrency(metrics.totalValue)}</div>
                    </div>
                    <div className="bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg p-6">
                        <div className="text-sm opacity-90">Total Quantity</div>
                        <div className="text-2xl font-bold">{metrics.totalQuantity}</div>
                    </div>
                    <div className="bg-gradient-to-r from-purple-500 to-purple-600 text-white rounded-lg p-6">
                        <div className="text-sm opacity-90">Average Price</div>
                        <div className="text-2xl font-bold">{formatCurrency(metrics.avgPrice)}</div>
                    </div>
                    <div className="bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-lg p-6">
                        <div className="text-sm opacity-90">Asset Types</div>
                        <div className="text-2xl font-bold">{metrics.assetTypes}</div>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    <div className="bg-white rounded-lg shadow-lg p-6">
                        <h3 className="text-xl font-semibold mb-4">Asset Type Distribution</h3>
                        {getAssetTypeDistribution() ? (
                            <div className="h-64">
                                <Pie 
                                    data={getAssetTypeDistribution()} 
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
                        <h3 className="text-xl font-semibold mb-4">Top Holdings by Value</h3>
                        {getTopHoldingsChart() ? (
                            <div className="h-64">
                                <Bar 
                                    data={getTopHoldingsChart()} 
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
                </div>

                <div className="bg-white rounded-lg shadow-lg p-6">
                    <div className="flex flex-wrap gap-4 items-center mb-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Filter</label>
                            <input
                                type="text"
                                placeholder="Search by ticker or company..."
                                value={filter}
                                onChange={(e) => setFilter(e.target.value)}
                                className="border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Sort By</label>
                            <select
                                value={sortBy}
                                onChange={(e) => setSortBy(e.target.value)}
                                className="border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            >
                                <option value="ticker">Ticker</option>
                                <option value="companyName">Company</option>
                                <option value="quantity">Quantity</option>
                                <option value="buyPrice">Buy Price</option>
                                <option value="totalValue">Total Value</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Order</label>
                            <select
                                value={sortOrder}
                                onChange={(e) => setSortOrder(e.target.value)}
                                className="border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            >
                                <option value="asc">Ascending</option>
                                <option value="desc">Descending</option>
                            </select>
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Ticker</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Company</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Quantity</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Buy Price</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total Value</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {filteredAndSortedHoldings.map((holding) => (
                                    <tr key={holding.id} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                            {holding.ticker}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {holding.companyName}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 capitalize">
                                            {holding.assetType}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {holding.quantity}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {formatCurrency(holding.buyPrice)}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {formatCurrency(holding.quantity * holding.buyPrice)}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                            <div className="flex space-x-2">
                                                <Link
                                                    to={`/holdings/edit/${holding.id}`}
                                                    className="text-blue-600 hover:text-blue-900"
                                                >
                                                    Edit
                                                </Link>
                                                <button
                                                    onClick={() => handleDelete(holding.id)}
                                                    className="text-red-600 hover:text-red-900"
                                                >
                                                    Delete
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        {filteredAndSortedHoldings.length === 0 && (
                            <div className="text-center py-8 text-gray-500">
                                {filter ? 'No holdings match your search criteria' : 'No holdings available'}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
};

export default HoldingsList;
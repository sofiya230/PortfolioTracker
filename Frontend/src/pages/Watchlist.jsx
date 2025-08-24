import React, { useState, useEffect } from 'react';
import { watchlistService } from '../services/watchlistService';
import { toast } from 'react-toastify';
import DashboardLayout from '../components/layout/DashboardLayout';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Filler } from 'chart.js';
import { Pie, Line, Bar } from 'react-chartjs-2';

ChartJS.register(
    ArcElement, Tooltip, Legend, CategoryScale, LinearScale, 
    PointElement, LineElement, BarElement, Title, Filler
);

const Watchlist = () => {
    const [watchlist, setWatchlist] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('');
    const [sortBy, setSortBy] = useState('ticker');
    const [sortOrder, setSortOrder] = useState('asc');
    const [newItem, setNewItem] = useState({ ticker: '', assetType: 'stock' });
    const [showAddForm, setShowAddForm] = useState(false);

    useEffect(() => {
        fetchWatchlist();
    }, []);

    const fetchWatchlist = async () => {
        try {
            setLoading(true);
            const data = await watchlistService.getWatchlist();
            setWatchlist(data);
        } catch (error) {
            toast.error('Failed to fetch watchlist');
        } finally {
            setLoading(false);
        }
    };

    const handleAddToWatchlist = async (e) => {
        e.preventDefault();
        if (!newItem.ticker.trim()) {
            toast.error('Please enter a ticker symbol');
            return;
        }

        try {
            await watchlistService.addToWatchlist(newItem);
            toast.success('Added to watchlist successfully');
            setNewItem({ ticker: '', assetType: 'stock' });
            setShowAddForm(false);
            fetchWatchlist();
        } catch (error) {
            toast.error('Failed to add item to watchlist');
        }
    };

    const handleRemoveFromWatchlist = async (id) => {
        if (window.confirm('Are you sure you want to remove this item from your watchlist?')) {
            try {
                await watchlistService.removeFromWatchlist(id);
                toast.success('Removed from watchlist successfully');
                fetchWatchlist();
            } catch (error) {
                toast.error('Failed to remove item from watchlist');
            }
        }
    };

    const filteredAndSortedWatchlist = watchlist
        .filter(item => {
            const matchesFilter = item.ticker.toLowerCase().includes(filter.toLowerCase()) ||
                                 item.companyName?.toLowerCase().includes(filter.toLowerCase());
            return matchesFilter;
        })
        .sort((a, b) => {
            let aValue, bValue;
            
            switch (sortBy) {
                case 'ticker':
                    aValue = a.ticker?.toLowerCase() || '';
                    bValue = b.ticker?.toLowerCase() || '';
                    break;
                case 'companyName':
                    aValue = a.companyName?.toLowerCase() || '';
                    bValue = b.companyName?.toLowerCase() || '';
                    break;
                case 'assetType':
                    aValue = a.assetType?.toLowerCase() || '';
                    bValue = b.assetType?.toLowerCase() || '';
                    break;
                case 'currentPrice':
                    aValue = a.currentPrice || 0;
                    bValue = b.currentPrice || 0;
                    break;
                default:
                    aValue = '';
                    bValue = '';
            }

            if (sortOrder === 'asc') {
                return aValue > bValue ? 1 : -1;
            } else {
                return aValue < bValue ? 1 : -1;
            }
        });

    const getAssetTypeDistribution = () => {
        const distribution = {};
        watchlist.forEach(item => {
            const type = item.assetType || 'Other';
            distribution[type] = (distribution[type] || 0) + 1;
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

    const getPriceDistribution = () => {
        const priceRanges = {
            'Under $10': 0,
            '$10-$50': 0,
            '$50-$100': 0,
            '$100-$500': 0,
            'Over $500': 0
        };

        watchlist.forEach(item => {
            const price = item.currentPrice || 0;
            if (price < 10) priceRanges['Under $10']++;
            else if (price < 50) priceRanges['$10-$50']++;
            else if (price < 100) priceRanges['$50-$100']++;
            else if (price < 500) priceRanges['$100-$500']++;
            else priceRanges['Over $500']++;
        });

        return {
            labels: Object.keys(priceRanges),
            datasets: [{
                label: 'Number of Assets',
                data: Object.values(priceRanges),
                backgroundColor: 'rgba(54, 162, 235, 0.8)',
                borderColor: 'rgb(54, 162, 235)',
                borderWidth: 1,
            }]
        };
    };

    const getWatchlistMetrics = () => {
        const totalItems = watchlist.length;
        const assetTypes = [...new Set(watchlist.map(item => item.assetType))].length;
        const avgPrice = watchlist.reduce((sum, item) => sum + (item.currentPrice || 0), 0) / Math.max(totalItems, 1);
        const priceRange = watchlist.length > 0 ? {
            min: Math.min(...watchlist.map(item => item.currentPrice || 0)),
            max: Math.max(...watchlist.map(item => item.currentPrice || 0))
        } : { min: 0, max: 0 };

        return { totalItems, assetTypes, avgPrice, priceRange };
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

    const metrics = getWatchlistMetrics();

    return (
        <DashboardLayout>
            <div className="space-y-6">
                <div className="flex justify-between items-center">
                    <h1 className="text-3xl font-bold">Watchlist</h1>
                    <button
                        onClick={() => setShowAddForm(!showAddForm)}
                        className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                    >
                        {showAddForm ? 'Cancel' : 'Add Item'}
                    </button>
                </div>

                {showAddForm && (
                    <div className="bg-white rounded-lg shadow-lg p-6">
                        <h3 className="text-xl font-semibold mb-4">Add to Watchlist</h3>
                        <form onSubmit={handleAddToWatchlist} className="flex flex-wrap gap-4 items-end">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Ticker Symbol</label>
                                <input
                                    type="text"
                                    value={newItem.ticker}
                                    onChange={(e) => setNewItem({ ...newItem, ticker: e.target.value.toUpperCase() })}
                                    placeholder="e.g., AAPL"
                                    className="border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Asset Type</label>
                                <select
                                    value={newItem.assetType}
                                    onChange={(e) => setNewItem({ ...newItem, assetType: e.target.value })}
                                    className="border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                >
                                    <option value="stock">Stock</option>
                                    <option value="etf">ETF</option>
                                    <option value="crypto">Crypto</option>
                                    <option value="gold">Gold</option>
                                </select>
                            </div>
                            <button
                                type="submit"
                                className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 transition-colors"
                            >
                                Add to Watchlist
                            </button>
                        </form>
                    </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg p-6">
                        <div className="text-sm opacity-90">Total Items</div>
                        <div className="text-2xl font-bold">{metrics.totalItems}</div>
                    </div>
                    <div className="bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg p-6">
                        <div className="text-sm opacity-90">Asset Types</div>
                        <div className="text-2xl font-bold">{metrics.assetTypes}</div>
                    </div>
                    <div className="bg-gradient-to-r from-purple-500 to-purple-600 text-white rounded-lg p-6">
                        <div className="text-sm opacity-90">Average Price</div>
                        <div className="text-2xl font-bold">{formatCurrency(metrics.avgPrice)}</div>
                    </div>
                    <div className="bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-lg p-6">
                        <div className="text-sm opacity-90">Price Range</div>
                        <div className="text-lg font-bold">{formatCurrency(metrics.minPrice)} - {formatCurrency(metrics.maxPrice)}</div>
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
                                                        return `${context.label}: ${value} items (${percentage}%)`;
                                                    }
                                                }
                                            }
                                        }
                                    }}
                                />
                            </div>
                        ) : (
                            <div className="h-64 flex items-center justify-center text-gray-500">
                                No watchlist data available
                            </div>
                        )}
                    </div>

                    <div className="bg-white rounded-lg shadow-lg p-6">
                        <h3 className="text-xl font-semibold mb-4">Price Distribution</h3>
                        {getPriceDistribution() ? (
                            <div className="h-64">
                                <Bar 
                                    data={getPriceDistribution()} 
                                    options={{
                                        responsive: true,
                                        maintainAspectRatio: false,
                                        plugins: {
                                            legend: { display: false },
                                            tooltip: {
                                                callbacks: {
                                                    label: (context) => `${context.label}: ${context.parsed.y} items`
                                                }
                                            }
                                        },
                                        scales: {
                                            y: {
                                                beginAtZero: true,
                                                ticks: {
                                                    stepSize: 1
                                                }
                                            }
                                        }
                                    }}
                                />
                            </div>
                        ) : (
                            <div className="h-64 flex items-center justify-center text-gray-500">
                                No watchlist data available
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
                                <option value="assetType">Asset Type</option>
                                <option value="currentPrice">Current Price</option>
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
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Current Price</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {filteredAndSortedWatchlist.map((item) => (
                                    <tr key={item.id} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                            {item.ticker}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {item.companyName}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 capitalize">
                                            {item.assetType}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {item.currentPrice ? formatCurrency(item.currentPrice) : 'N/A'}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                            <button
                                                onClick={() => handleRemoveFromWatchlist(item.id)}
                                                className="text-red-600 hover:text-red-900"
                                            >
                                                Remove
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        {filteredAndSortedWatchlist.length === 0 && (
                            <div className="text-center py-8 text-gray-500">
                                {filter ? 'No watchlist items match your search criteria' : 'No watchlist items available'}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
};

export default Watchlist;

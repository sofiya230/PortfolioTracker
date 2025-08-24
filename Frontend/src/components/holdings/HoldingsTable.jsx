import React from 'react';
import { Link } from 'react-router-dom';

const HoldingsTable = ({
    holdings,
    sortConfig,
    requestSort,
    selectedHolding,
    handleSelectHolding,
    handleDeleteHolding,
    formatCurrency
}) => {
    const SortIcon = ({ columnKey }) => {
        if (sortConfig.key !== columnKey) {
            return (
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4 ml-1 text-gray-300">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 15L12 18.75 15.75 15m-7.5-6L12 5.25 15.75 9" />
                </svg>
            );
        }

        return sortConfig.direction === 'ascending' ? (
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4 ml-1 text-blue-600">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 15.75l7.5-7.5 7.5 7.5" />
            </svg>
        ) : (
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4 ml-1 text-blue-600">
                <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
            </svg>
        );
    };

    return (
        <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                    <tr>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer" onClick={() => requestSort('ticker')}>
                            <div className="flex items-center">
                                Ticker
                                <SortIcon columnKey="ticker" />
                            </div>
                        </th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer" onClick={() => requestSort('quantity')}>
                            <div className="flex items-center">
                                Quantity
                                <SortIcon columnKey="quantity" />
                            </div>
                        </th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer" onClick={() => requestSort('price')}>
                            <div className="flex items-center">
                                Purchase Price
                                <SortIcon columnKey="price" />
                            </div>
                        </th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer" onClick={() => requestSort('currentPrice')}>
                            <div className="flex items-center">
                                Current Price
                                <SortIcon columnKey="currentPrice" />
                            </div>
                        </th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer" onClick={() => requestSort('totalValue')}>
                            <div className="flex items-center">
                                Total Value
                                <SortIcon columnKey="totalValue" />
                            </div>
                        </th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer" onClick={() => requestSort('gainLoss')}>
                            <div className="flex items-center">
                                Gain/Loss
                                <SortIcon columnKey="gainLoss" />
                            </div>
                        </th>
                        <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Actions
                        </th>
                    </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                    {holdings.map((holding) => {
                        const currentPrice = holding.currentPrice || holding.price;
                        const totalValue = holding.quantity * currentPrice;
                        const gainLoss = (currentPrice - holding.price) * holding.quantity;
                        const gainLossPercent = ((currentPrice / holding.price) - 1) * 100;

                        return (
                            <tr
                                key={holding.id}
                                className={`hover:bg-gray-50 cursor-pointer ${selectedHolding?.id === holding.id ? 'bg-blue-50' : ''}`}
                                onClick={() => handleSelectHolding(holding)}
                            >
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                    {holding.ticker}
                                    <span className={`ml-2 px-2 py-0.5 text-xs rounded-full ${holding.assetType === 'stock' ? 'bg-blue-100 text-blue-800' :
                                            holding.assetType === 'etf' ? 'bg-green-100 text-green-800' :
                                                holding.assetType === 'crypto' ? 'bg-purple-100 text-purple-800' :
                                                    'bg-gray-100 text-gray-800'
                                        }`}>
                                        {holding.assetType || 'stock'}
                                    </span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                    {holding.quantity}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                    {formatCurrency(holding.price)}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                    {formatCurrency(currentPrice)}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                    {formatCurrency(totalValue)}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm">
                                    <div className={gainLoss >= 0 ? 'text-green-600' : 'text-red-600'}>
                                        {gainLoss >= 0 ? '+' : ''}{formatCurrency(gainLoss)}
                                        <span className="block text-xs text-gray-500">
                                            {gainLossPercent >= 0 ? '+' : ''}{gainLossPercent.toFixed(2)}%
                                        </span>
                                    </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                    <Link
                                        to={`/holdings/edit/${holding.id}`}
                                        className="text-indigo-600 hover:text-indigo-900 mr-4"
                                        onClick={(e) => e.stopPropagation()}
                                    >
                                        Edit
                                    </Link>
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleDeleteHolding(holding.id);
                                        }}
                                        className="text-red-600 hover:text-red-900"
                                    >
                                        Delete
                                    </button>
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
};

export default HoldingsTable;
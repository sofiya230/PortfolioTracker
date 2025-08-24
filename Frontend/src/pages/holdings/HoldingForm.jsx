import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { holdingsService } from '../../services/holdingsService';
import { toast } from 'react-toastify';

const HoldingForm = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [formData, setFormData] = useState({
        ticker: '',
        quantity: '',
        buyPrice: '',
        purchaseDate: new Date().toISOString().split('T')[0],
        notes: '',
        assetType: 'Stock',
        currency: 'USD',
        unit: 'Shares'
    });

    useEffect(() => {
        if (id) {
            fetchHolding();
        } else {
            setLoading(false);
        }
    }, [id]);

    const fetchHolding = async () => {
        try {
            const data = await holdingsService.getHolding(id);
            setFormData({
                ticker: data.ticker || '',
                quantity: data.quantity || '',
                buyPrice: data.buyPrice || '',
                purchaseDate: data.purchaseDate ? data.purchaseDate.split('T')[0] : new Date().toISOString().split('T')[0],
                notes: data.notes || '',
                assetType: data.assetType || 'Stock',
                currency: data.currency || 'USD',
                unit: data.unit || 'Shares'
            });
        } catch (error) {
            toast.error('Failed to load holding data');
            navigate(-1);
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.ticker || !formData.quantity || !formData.buyPrice) {
            toast.error('Ticker, quantity and purchase price are required');
            return;
        }

        setSubmitting(true);

        try {
            const holdingData = {
                ticker: formData.ticker,
                quantity: parseFloat(formData.quantity),
                buyPrice: parseFloat(formData.buyPrice),
                purchaseDate: formData.purchaseDate,
                notes: formData.notes,
                assetType: formData.assetType,
                currency: formData.currency,
                unit: formData.unit
            };

            if (id) {
                await holdingsService.updateHolding(id, holdingData);
                toast.success('Holding updated successfully');
            } else {
                await holdingsService.createHolding(holdingData);
                toast.success('Holding created successfully');
            }

            navigate('/dashboard');
        } catch (error) {
            toast.error(id ? 'Failed to update holding' : 'Failed to create holding');
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
            </div>
        );
    }

    return (
        <div className="max-w-3xl mx-auto p-4">
            <h1 className="text-3xl font-bold mb-6">{id ? 'Edit' : 'Add New'} Holding</h1>

            <div className="bg-white rounded-lg shadow-md p-6">
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label htmlFor="ticker" className="block text-sm font-medium text-gray-700">
                                Ticker Symbol *
                            </label>
                            <input
                                type="text"
                                id="ticker"
                                name="ticker"
                                value={formData.ticker}
                                onChange={handleChange}
                                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                placeholder="e.g., AAPL"
                                required
                            />
                        </div>

                        <div>
                            <label htmlFor="assetType" className="block text-sm font-medium text-gray-700">
                                Asset Type
                            </label>
                            <select
                                id="assetType"
                                name="assetType"
                                value={formData.assetType}
                                onChange={handleChange}
                                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                            >
                                <option value="Stock">Stock</option>
                                <option value="ETF">ETF</option>
                                <option value="Crypto">Crypto</option>
                                <option value="Bond">Bond</option>
                                <option value="Other">Other</option>
                            </select>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label htmlFor="quantity" className="block text-sm font-medium text-gray-700">
                                Quantity *
                            </label>
                            <input
                                type="number"
                                id="quantity"
                                name="quantity"
                                value={formData.quantity}
                                onChange={handleChange}
                                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                placeholder="Number of units"
                                step="0.0001"
                                min="0"
                                required
                            />
                        </div>

                        <div>
                            <label htmlFor="unit" className="block text-sm font-medium text-gray-700">
                                Unit
                            </label>
                            <input
                                type="text"
                                id="unit"
                                name="unit"
                                value={formData.unit}
                                onChange={handleChange}
                                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                placeholder="e.g., Shares, Coins, etc."
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label htmlFor="buyPrice" className="block text-sm font-medium text-gray-700">
                                Purchase Price *
                            </label>
                            <div className="mt-1 relative rounded-md shadow-sm">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <span className="text-gray-500 sm:text-sm">$</span>
                                </div>
                                <input
                                    type="number"
                                    id="buyPrice"
                                    name="buyPrice"
                                    value={formData.buyPrice}
                                    onChange={handleChange}
                                    className="block w-full pl-7 pr-12 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                    placeholder="0.00"
                                    step="0.01"
                                    min="0"
                                    required
                                />
                            </div>
                        </div>

                        <div>
                            <label htmlFor="currency" className="block text-sm font-medium text-gray-700">
                                Currency
                            </label>
                            <select
                                id="currency"
                                name="currency"
                                value={formData.currency}
                                onChange={handleChange}
                                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                            >
                                <option value="USD">USD</option>
                                <option value="EUR">EUR</option>
                                <option value="GBP">GBP</option>
                                <option value="JPY">JPY</option>
                                <option value="CAD">CAD</option>
                            </select>
                        </div>
                    </div>

                    <div>
                        <label htmlFor="purchaseDate" className="block text-sm font-medium text-gray-700">
                            Purchase Date
                        </label>
                        <input
                            type="date"
                            id="purchaseDate"
                            name="purchaseDate"
                            value={formData.purchaseDate}
                            onChange={handleChange}
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                            required
                        />
                    </div>

                    <div>
                        <label htmlFor="notes" className="block text-sm font-medium text-gray-700">
                            Notes (Optional)
                        </label>
                        <textarea
                            id="notes"
                            name="notes"
                            value={formData.notes}
                            onChange={handleChange}
                            rows="3"
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                            placeholder="Any notes about this holding"
                        />
                    </div>

                    <div className="flex space-x-4">
                        <button
                            type="button"
                            onClick={() => navigate('/dashboard')}
                            className="py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={submitting}
                            className="flex-1 py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
                        >
                            {submitting ? (
                                <span className="flex items-center justify-center">
                                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    {id ? 'Updating...' : 'Creating...'}
                                </span>
                            ) : (
                                id ? 'Update Holding' : 'Create Holding'
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default HoldingForm;
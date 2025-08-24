import api from './api';

export const holdingsService = {
    getHoldings: async () => {
        try {
            const response = await api.get('/Holdings');
            if (!response.data || response.data.length === 0) {
                return [];
            }
            return response.data;
        } catch (error) {
            throw error;
        }
    },

    getHolding: async (id) => {
        try {
            const response = await api.get(`/Holdings/${id}`);
            return response.data;
        } catch (error) {
            throw error;
        }
    },

    createHolding: async (holdingData) => {
        try {
            const payload = {
                ticker: holdingData.ticker,
                companyName: holdingData.companyName,
                assetType: holdingData.assetType,
                units: holdingData.units,
                purchasePrice: holdingData.purchasePrice,
                purchaseDate: holdingData.purchaseDate,
                notes: holdingData.notes,
                currency: holdingData.currency
            };

            const response = await api.post('/Holdings', payload);
            return response.data;
        } catch (error) {
            throw error;
        }
    },

    updateHolding: async (id, holdingData) => {
        try {
            const payload = {
                ticker: holdingData.ticker,
                companyName: holdingData.companyName,
                assetType: holdingData.assetType,
                units: holdingData.units,
                purchasePrice: holdingData.purchasePrice,
                purchaseDate: holdingData.purchaseDate,
                notes: holdingData.notes,
                currency: holdingData.currency
            };

            const response = await api.put(`/Holdings/${id}`, payload);
            return response.data;
        } catch (error) {
            throw error;
        }
    },

    deleteHolding: async (id) => {
        try {
            const response = await api.delete(`/Holdings/${id}`);
            return response.data;
        } catch (error) {
            throw error;
        }
    }
};
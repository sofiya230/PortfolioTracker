import api from './api';

export const watchlistService = {

    getWatchlist: async () => {
        try {
            const response = await api.get('/Watchlist');
            return response.data;
        } catch (error) {
            throw error;
        }
    },

    addToWatchlist: async (tickerData) => {
        const payload = {
            ticker: tickerData.ticker.toUpperCase(),
            assetType: tickerData.assetType || "Stock"
        };
        try {
            const response = await api.post('/Watchlist', payload);
            return response.data;
        } catch (error) {
            throw error;
        }
    },

    removeFromWatchlist: async (id) => {
        try {
            const response = await api.delete(`/Watchlist/${id}`);
            return response.data;
        } catch (error) {
            throw error;
        }
    }
};

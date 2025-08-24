import api from './api';

export const portfolioService = {
    getPortfolioSummary: async () => {
        try {
            const response = await api.get('/Portfolio/summary');
            return response.data;
        } catch (error) {
            throw error;
        }
    },

    getPortfolio: async () => {
        try {
            const response = await api.get('/Portfolio/portfolio');
            return response.data;
        } catch (error) {
            throw error;
        }
    },

    getStockHistory: async (ticker) => {
        try {
            const response = await api.get(`/Portfolio/stock-history/${ticker}`);
            return response.data;
        } catch (error) {
            throw error;
        }
    },

    getEtfHistory: async (ticker) => {
        try {
            const response = await api.get(`/Portfolio/etf-history/${ticker}`);
            return response.data;
        } catch (error) {
            throw error;
        }
    },

    getCryptoHistory: async (ticker) => {
        try {
            const response = await api.get(`/Portfolio/crypto-history/${ticker}`);
            return response.data;
        } catch (error) {
            throw error;
        }
    },

    getPortfolioAnalytics: async (portfolioId) => {
        try {
            const response = await api.get(`/Portfolio/analytics/${portfolioId}`);
            return response.data;
        } catch (error) {
            throw error;
        }
    }
};

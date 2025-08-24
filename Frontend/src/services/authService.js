import api from './api';

export const authService = {
    login: async (credentials) => {
        const loginData = {
            username: credentials.username,
            password: credentials.password,
            rememberMe: credentials.rememberMe || false
        };

        const response = await api.post('/User/login', loginData);

        if (
            response.data.twoFactorRequired ||
            response.data.require2FA ||
            (
                typeof response.data === 'object' && (
                    (response.data.userId || response.data.UserId) &&
                    !response.data.token &&
                    !response.data.Token
                )
            )
        ) {
            return response.data; // { twoFactorRequired: true, userId: ... }
        }

        if (typeof response.data === 'string') {
            localStorage.setItem('token', response.data);
            try {
                const base64Url = response.data.split('.')[1];
                const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
                const payload = JSON.parse(window.atob(base64));
                const userData = {
                    id: payload.id || payload["http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier"],
                    username: payload["http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name"],
                    email: payload["http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress"],
                    role: payload["http://schemas.microsoft.com/ws/2008/06/identity/claims/role"]
                };
                localStorage.setItem('user', JSON.stringify(userData));
            } catch (error) {

            }
            return { token: response.data };
        }

        if (response.data.token || response.data.Token) {
            localStorage.setItem('token', response.data.token || response.data.Token);
            if (response.data.user) {
                localStorage.setItem('user', JSON.stringify(response.data.user));
            }
            return response.data;
        }

        return response.data;
    },

    register: async (userData) => {
        const response = await api.post('/User/register', userData);
        return response.data;
    },

    logout: () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
    },

    forgotPassword: async (email) => {
        const response = await api.post('/Password/forgot', { email });
        return response.data;
    },

    resetPassword: async (token, newPassword) => {
        const response = await api.post('/Password/reset', { token, newPassword });
        return response.data;
    },

    getCurrentUser: () => {
        const userStr = localStorage.getItem('user');
        if (userStr) {
            return JSON.parse(userStr);
        }
        return null;
    },

    isAuthenticated: () => {
        return !!localStorage.getItem('token');
    },

    enableTwoFactor: async (userId) => {
        const response = await api.post(`/2fa/enable?userId=${userId}`);

        return response.data;
    },

    disableTwoFactor: async (userId) => {
        const response = await api.post(`/2fa/disable?userId=${userId}`);

        return response.data;
    },

    updatePassword: async (passwordData) => {
        const response = await api.put('/User/password', passwordData);
        return response.data;
    },

    updateUserProfile: async (profileData) => {
        const response = await api.put('/User/profile', profileData);
        return response.data;
    },

    verifyTwoFactor: async (verificationData) => {
        const response = await api.post('/2fa/verify', verificationData);
        return response.data;
    }
};

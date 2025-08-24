import React, { createContext, useState, useEffect, useContext, useCallback } from 'react';
import { authService } from '../services/authService';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [currentUser, setCurrentUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [isAuthenticated, setIsAuthenticated] = useState(false);

    const reloadUser = useCallback(async () => {
        const token = localStorage.getItem('token');
        if (token) {
            try {
                // Validate token by making a request to a protected endpoint
                const response = await fetch('http://localhost:5073/api/User/secure-data', {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });
                
                if (response.ok) {
                    // Token is valid, get user data
                    const user = authService.getCurrentUser();
                    if (user) {
                        setCurrentUser(user);
                        setIsAuthenticated(true);
                    } else {
                        // User data not in localStorage, clear token
                        localStorage.removeItem('token');
                        setCurrentUser(null);
                        setIsAuthenticated(false);
                    }
                } else {
                    // Token is invalid, clear it
                    localStorage.removeItem('token');
                    setCurrentUser(null);
                    setIsAuthenticated(false);
                }
            } catch (error) {
                // Network error or other issue, clear token
                localStorage.removeItem('token');
                setCurrentUser(null);
                setIsAuthenticated(false);
            }
        }
        setLoading(false);
    }, []);

    const checkAuthStatus = useCallback(() => {
        const token = localStorage.getItem('token');
        if (token) {
            reloadUser();
        } else {
            setLoading(false);
        }
    }, [reloadUser]);

    useEffect(() => {
        checkAuthStatus();
    }, [checkAuthStatus]);

    const login = async (email, password) => {
        try {
            const response = await authService.login(email, password);
            
            // Handle different response formats
            if (response.token) {
                localStorage.setItem('token', response.token);
                // Get user data from localStorage (set by authService)
                const user = authService.getCurrentUser();
                if (user) {
                    setCurrentUser(user);
                    setIsAuthenticated(true);
                }
            } else if (response.twoFactorRequired) {
                // Handle 2FA case
                return response;
            }
            
            return { success: true };
        } catch (error) {
            return { success: false, message: error.message };
        }
    };

    const register = async (userData) => {
        try {
            const response = await authService.register(userData);
            
            if (response.token) {
                localStorage.setItem('token', response.token);
                // Get user data from localStorage (set by authService)
                const user = authService.getCurrentUser();
                if (user) {
                    setCurrentUser(user);
                    setIsAuthenticated(true);
                }
            }
            
            return { success: true };
        } catch (error) {
            return { success: false, message: error.message };
        }
    };

    const logout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setCurrentUser(null);
        setIsAuthenticated(false);
    };

    const forgotPassword = async (email) => {
        try {
            setError(null);
            setLoading(true);
            const data = await authService.forgotPassword(email);
            return data;
        } catch (err) {
            setError(err.response?.data?.message || 'An error occurred');
            throw err;
        } finally {
            setLoading(false);
        }
    };

    const resetPassword = async (token, newPassword) => {
        try {
            setError(null);
            setLoading(true);
            const data = await authService.resetPassword(token, newPassword);
            return data;
        } catch (err) {
            setError(err.response?.data?.message || 'An error occurred');
            throw err;
        } finally {
            setLoading(false);
        }
    };

    const enableTwoFactor = async (userId) => {
        try {
            setLoading(true);
            await authService.enableTwoFactor(userId);

            const user = authService.getCurrentUser();
            if (user) {
                user.isTwoFactorEnabled = true;
                localStorage.setItem('user', JSON.stringify(user));
            }
            reloadUser();
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to enable 2FA');
            throw err;
        } finally {
            setLoading(false);
        }
    };

    const disableTwoFactor = async (userId) => {
        try {
            setLoading(true);
            await authService.disableTwoFactor(userId);

            const user = authService.getCurrentUser();
            if (user) {
                user.isTwoFactorEnabled = false;
                localStorage.setItem('user', JSON.stringify(user));
            }
            reloadUser();
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to disable 2FA');
            throw err;
        } finally {
            setLoading(false);
        }
    };

    const updateUserProfile = async (profileData) => {
        try {
            setLoading(true);
            const data = await authService.updateUserProfile(profileData);
            reloadUser();
            return data;
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to update profile');
            throw err;
        } finally {
            setLoading(false);
        }
    };

    const updatePassword = async (passwordData) => {
        try {
            setLoading(true);
            const data = await authService.updatePassword(passwordData);
            return data;
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to update password');
            throw err;
        } finally {
            setLoading(false);
        }
    };

    const verifyTwoFactor = async (verificationData) => {
        try {
            setLoading(true);
            const data = await authService.verifyTwoFactor(verificationData);
            return data;
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to verify 2FA');
            throw err;
        } finally {
            setLoading(false);
        }
    };

    const value = {
        currentUser,
        loading,
        error,
        login,
        register,
        logout,
        forgotPassword,
        resetPassword,
        isAuthenticated,
        checkAuthStatus,
        enableTwoFactor,
        disableTwoFactor,
        reloadUser,
        updateUserProfile,
        updatePassword,
        verifyTwoFactor,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

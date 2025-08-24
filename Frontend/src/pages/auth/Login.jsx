import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { authService } from '../../services/authService';
import { toast } from 'react-toastify';

const Login = () => {

    const [show2FA, setShow2FA] = useState(false);
    const [twoFactorUserId, setTwoFactorUserId] = useState(null);

    const [formData, setFormData] = useState({
        username: '',
        password: '',
        rememberMe: false,
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const [twoFactorCode, setTwoFactorCode] = useState('');
    const [isVerifying2FA, setIsVerifying2FA] = useState(false);

    const { login } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handle2FACodeChange = (e) => {
        setTwoFactorCode(e.target.value);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            const response = await login(formData);

            const token = response?.token || response?.Token || localStorage.getItem('token');
            if (token) {
                toast.success('Login successful!');
                const destination = location.state?.from?.pathname || '/dashboard';
                navigate(destination, { replace: true });
                setIsSubmitting(false);
                return;
            }

            if (
                response?.twoFactorRequired ||
                response?.TwoFactorRequired ||
                response?.require2FA ||
                (!token && (response?.userId || response?.UserId || response?.id))
            ) {
                setShow2FA(true);
                setTwoFactorUserId(response.userId || response.UserId || response.id);
                toast.info('A verification code has been sent to your email.');
                setIsSubmitting(false);
                return;
            }

            toast.error('Authentication failed - no token received and 2FA not triggered.');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Login failed. Please check your credentials.');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handle2FASubmit = async (e) => {
        e.preventDefault();
        setIsVerifying2FA(true);
        try {
            const response = await authService.verifyTwoFactor({
                userId: twoFactorUserId,
                code: twoFactorCode,
            });
            const token = response?.token || response?.Token || (typeof response === "string" ? response : null);
            if (token) {
                localStorage.setItem('token', token);
                try {
                    const base64Url = token.split('.')[1];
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
                toast.success('Login successful!');
                const destination = location.state?.from?.pathname || '/dashboard';
                navigate(destination, { replace: true });
            } else {
                toast.error(response?.message || 'Invalid code. Please try again.');
            }
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to verify code.');
        } finally {
            setIsVerifying2FA(false);
        }
    };

    const handleBackToLogin = () => {
        setShow2FA(false);
        setTwoFactorUserId(null);
        setTwoFactorCode('');
    };

    return (
        <div className="flex min-h-[80vh] items-center justify-center">
            <div className="w-full max-w-md p-8 space-y-6 bg-white rounded-lg shadow-md">
                <div className="text-center">
                    <h1 className="text-3xl font-bold text-gray-900">Login</h1>
                    <p className="mt-2 text-gray-600">Sign in to your account</p>
                </div>

                {}
                <div className="flex flex-col items-center">
                    {}
                    <span className="text-gray-500 text-sm my-2"></span>
                </div>

                {show2FA ? (

                    <form onSubmit={handle2FASubmit} className="space-y-6">
                        <div>
                            <label htmlFor="twoFactorCode" className="block text-sm font-medium text-gray-700">
                                Enter 2FA Code
                            </label>
                            <input
                                id="twoFactorCode"
                                name="twoFactorCode"
                                type="text"
                                inputMode="numeric"
                                pattern="[0-9]*"
                                maxLength={6}
                                required
                                value={twoFactorCode}
                                onChange={handle2FACodeChange}
                                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                placeholder="Enter the code from your email"
                                autoFocus
                            />
                        </div>
                        <button
                            type="submit"
                            disabled={isVerifying2FA}
                            className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
                        >
                            {isVerifying2FA ? 'Verifying...' : 'Verify Code & Sign In'}
                        </button>
                        <div className="text-center">
                            <button
                                type="button"
                                onClick={handleBackToLogin}
                                className="text-sm text-blue-600 hover:underline"
                            >
                                &larr; Back to Login
                            </button>
                        </div>
                    </form>
                ) : (

                    <form onSubmit={handleSubmit} autoComplete="on" className="space-y-6">
                        <div>
                            <label htmlFor="username" className="block text-sm font-medium text-gray-700">
                                Username
                            </label>
                            <input
                                id="username"
                                name="username"
                                type="text"
                                required
                                autoComplete="username"
                                value={formData.username}
                                onChange={handleChange}
                                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                placeholder="Enter your username"
                            />
                        </div>
                        <div className="relative">
                            <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                                Password
                            </label>
                            <input
                                id="password"
                                name="password"
                                type={showPassword ? "text" : "password"}
                                required
                                autoComplete="current-password"
                                value={formData.password}
                                onChange={handleChange}
                                className="mt-1 block w-full px-3 py-2 pr-10 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                placeholder="Enter your password"
                            />
                            <button
                                type="button"
                                tabIndex={-1}
                                className="absolute right-3 top-9 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 focus:outline-none"
                                onClick={() => setShowPassword((v) => !v)}
                                aria-label={showPassword ? "Hide password" : "Show password"}
                            >
                                {showPassword ? (
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path d="M1.5 12s4-7.5 10.5-7.5S22.5 12 22.5 12s-4 7.5-10.5 7.5S1.5 12 1.5 12z" stroke="currentColor" strokeWidth="1.5" />
                                        <circle cx="12" cy="12" r="3.5" stroke="currentColor" strokeWidth="1.5" />
                                    </svg>
                                ) : (
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path d="M17.94 17.94A10.47 10.47 0 0112 19.5c-6.5 0-10.5-7.5-10.5-7.5a20.09 20.09 0 014.65-5.94M9.4 9.4A3.5 3.5 0 0012 15.5c.79 0 1.53-.26 2.12-.7M3 3l18 18" stroke="currentColor" strokeWidth="1.5" />
                                    </svg>
                                )}
                            </button>
                        </div>
                        <div className="flex items-center justify-between">
                            <div className="flex items-center">
                                <input
                                    id="rememberMe"
                                    name="rememberMe"
                                    type="checkbox"
                                    checked={formData.rememberMe}
                                    onChange={(e) => setFormData((prev) => ({ ...prev, rememberMe: e.target.checked }))}
                                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                                />
                                <label htmlFor="rememberMe" className="ml-2 block text-sm text-gray-700">
                                    Remember me
                                </label>
                            </div>
                            <div className="text-sm">
                                <Link to="/forgot-password" className="text-blue-600 hover:text-blue-500">
                                    Forgot your password?
                                </Link>
                            </div>
                        </div>
                        <div>
                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
                            >
                                {isSubmitting ? (
                                    <span className="flex items-center">
                                        <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                        </svg>
                                        Logging in...
                                    </span>
                                ) : (
                                    'Sign in'
                                )}
                            </button>
                        </div>
                    </form>
                )}

                <div className="text-center mt-4">
                    <p className="text-sm text-gray-600">
                        Don't have an account?{' '}
                        <Link to="/register" className="text-blue-600 hover:text-blue-500">
                            Register
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Login;

import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'react-toastify';
import DashboardLayout from '../components/layout/DashboardLayout';

const Profile = () => {
    const {
        currentUser,
        updateUserProfile,
        enableTwoFactor,
        disableTwoFactor,
        verifyTwoFactor,
        loading,
        isAuthenticated
    } = useAuth();

    const [profileData, setProfileData] = useState({
        username: '',
        email: ''
    });

    const [is2FAEnabled, setIs2FAEnabled] = useState(!!currentUser?.isTwoFactorEnabled);
    const [show2FASetup, setShow2FASetup] = useState(false);
    const [qrCodeUrl, setQrCodeUrl] = useState('');
    const [twoFactorSecret, setTwoFactorSecret] = useState('');
    const [verificationCode, setVerificationCode] = useState('');
    const [enabling2FA, setEnabling2FA] = useState(false);
    const [disabling2FA, setDisabling2FA] = useState(false);

    const [updatingProfile, setUpdatingProfile] = useState(false);

    useEffect(() => {
        if (currentUser) {
            setProfileData({
                username: currentUser.username || '',
                email: currentUser.email || ''
            });
            setIs2FAEnabled(!!currentUser.isTwoFactorEnabled);
        }
    }, [currentUser]);

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
            </div>
        );
    }

    if (!isAuthenticated || !currentUser) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="text-center">
                    <h2 className="text-2xl font-bold text-gray-900 mb-4">Please login to view your profile</h2>
                    <p className="text-gray-600">You need to be authenticated to access this page.</p>
                </div>
            </div>
        );
    }

    const handleProfileChange = (e) => {
        const { name, value } = e.target;
        setProfileData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleUpdateProfile = async (e) => {
        e.preventDefault();

        if (profileData.username.trim() === '') {
            toast.error('Username cannot be empty');
            return;
        }

        setUpdatingProfile(true);

        try {
            await updateUserProfile({
                username: profileData.username
            });
            toast.success('Profile updated successfully');
        } catch (error) {
            toast.error('Failed to update profile');
        } finally {
            setUpdatingProfile(false);
        }
    };


    const handleEnable2FA = async () => {
        setEnabling2FA(true);
        try {

            const data = await enableTwoFactor();
            setQrCodeUrl(data.qrCodeImageUrl);
            setTwoFactorSecret(data.secret);
            setShow2FASetup(true);
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to enable 2FA');
        } finally {
            setEnabling2FA(false);
        }
    };

    const handleVerify2FA = async (e) => {
        e.preventDefault();
        try {
            const result = await verifyTwoFactor({
                userId: currentUser.id,
                code: verificationCode
            });
            if (result && result.success) {
                setIs2FAEnabled(true);
                setShow2FASetup(false);
                setVerificationCode('');

                const user = JSON.parse(localStorage.getItem('user'));
                if (user) {
                    user.isTwoFactorEnabled = true;
                    localStorage.setItem('user', JSON.stringify(user));
                }
                if (typeof currentUser === "object") currentUser.isTwoFactorEnabled = true;

                toast.success('Two-Factor Authentication enabled!');
            } else {
                toast.error(result?.message || 'Invalid code. Please try again.');
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to verify 2FA code');
        }
    };

    const handleDisable2FA = async () => {
        setDisabling2FA(true);
        try {
            await disableTwoFactor();
            setIs2FAEnabled(false);

            const user = JSON.parse(localStorage.getItem('user'));
            if (user) {
                user.isTwoFactorEnabled = false;
                localStorage.setItem('user', JSON.stringify(user));
            }
            if (typeof currentUser === "object") currentUser.isTwoFactorEnabled = false;

            toast.success('Two-Factor Authentication disabled!');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to disable 2FA');
        } finally {
            setDisabling2FA(false);
        }
    };


    return (
        <DashboardLayout>
            <div className="space-y-8">
                <h1 className="text-3xl font-bold">Your Profile</h1>

                <div className="bg-white rounded-lg shadow p-6">
                    <h2 className="text-xl font-bold mb-4">Profile Information</h2>
                    <form onSubmit={handleUpdateProfile} className="space-y-4">
                        <div>
                            <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                                Email
                            </label>
                            <input
                                type="email"
                                id="email"
                                name="email"
                                value={profileData.email}
                                readOnly
                                disabled
                                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm bg-gray-50 text-gray-500"
                            />
                            <p className="mt-1 text-sm text-gray-500">
                                Email address cannot be changed
                            </p>
                        </div>

                        <div>
                            <label htmlFor="username" className="block text-sm font-medium text-gray-700">
                                Username
                            </label>
                            <input
                                type="text"
                                id="username"
                                name="username"
                                value={profileData.username}
                                onChange={handleProfileChange}
                                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                required
                            />
                        </div>

                        <div className="flex justify-end">
                            <button
                                type="submit"
                                disabled={updatingProfile}
                                className="py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
                            >
                                {updatingProfile ? (
                                    <span className="flex items-center">
                                        <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                        </svg>
                                        Updating...
                                    </span>
                                ) : (
                                    'Update Profile'
                                )}
                            </button>
                        </div>
                    </form>
                </div>

                <div className="bg-white rounded-lg shadow p-6">
                    <h2 className="text-xl font-bold mb-4">Two-Factor Authentication (2FA)</h2>
                    {is2FAEnabled ? (
                        <div>
                            <p className="mb-2 text-green-700 font-medium">2FA is currently <b>enabled</b> on your account.</p>
                            <button
                                className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 disabled:opacity-60"
                                onClick={handleDisable2FA}
                                disabled={disabling2FA}
                            >
                                {disabling2FA ? 'Disabling...' : 'Disable Two-Factor Authentication'}
                            </button>
                        </div>
                    ) : show2FASetup ? (
                        <form onSubmit={handleVerify2FA} className="space-y-4">
                            <div>
                                <p className="mb-2">
                                    Scan the QR code below using your Google Authenticator app or enter the secret manually.
                                </p>
                                <div className="flex items-center space-x-6">
                                    {qrCodeUrl && (
                                        <img src={qrCodeUrl} alt="2FA QR Code" className="w-32 h-32 border" />
                                    )}
                                    <div>
                                        <div>
                                            <b>Secret:</b>
                                            <span className="ml-2 font-mono text-gray-700">{twoFactorSecret}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div>
                                <label htmlFor="verificationCode" className="block text-sm font-medium text-gray-700">
                                    Enter 6-digit code from Authenticator App
                                </label>
                                <input
                                    type="text"
                                    id="verificationCode"
                                    name="verificationCode"
                                    value={verificationCode}
                                    onChange={e => setVerificationCode(e.target.value)}
                                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                    required
                                    maxLength={6}
                                    inputMode="numeric"
                                />
                            </div>
                            <div className="flex justify-end">
                                <button
                                    type="submit"
                                    className="py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                                >
                                    Verify & Enable 2FA
                                </button>
                            </div>
                        </form>
                    ) : (
                        <div>
                            <p className="mb-2 text-yellow-700">2FA is <b>not enabled</b> on your account.</p>
                            <button
                                className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:opacity-60"
                                onClick={handleEnable2FA}
                                disabled={enabling2FA}
                            >
                                {enabling2FA ? 'Loading...' : 'Enable Two-Factor Authentication'}
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </DashboardLayout>
    );
};

export default Profile;

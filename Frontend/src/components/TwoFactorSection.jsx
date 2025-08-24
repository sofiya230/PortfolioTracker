import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'react-toastify';

const TwoFactorSection = ({ currentUser }) => {
    const { enableTwoFactor, disableTwoFactor, reloadUser } = useAuth();
    const [enabling2FA, setEnabling2FA] = React.useState(false);
    const [disabling2FA, setDisabling2FA] = React.useState(false);

    const is2FAEnabled = !!currentUser?.isTwoFactorEnabled;

    const handleEnable2FA = async () => {
        setEnabling2FA(true);
        try {
            await enableTwoFactor(currentUser.id);
            toast.success('Two-Factor Authentication enabled!');
            reloadUser();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to enable 2FA');
        } finally {
            setEnabling2FA(false);
        }
    };

    const handleDisable2FA = async () => {
        setDisabling2FA(true);
        try {
            await disableTwoFactor(currentUser.id);
            toast.success('Two-Factor Authentication disabled!');
            reloadUser();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to disable 2FA');
        } finally {
            setDisabling2FA(false);
        }
    };

    return (
        <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-bold mb-4">Two-Factor Authentication (2FA)</h2>
            {is2FAEnabled ? (
                <div>
                    <p className="mb-2 text-green-700 font-medium">2FA is <b>enabled</b> on your account.</p>
                    <p className="mb-2 text-gray-700">A code will be sent to your email whenever you log in.</p>
                    <button
                        className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 disabled:opacity-60"
                        onClick={handleDisable2FA}
                        disabled={disabling2FA}
                    >
                        {disabling2FA ? 'Disabling...' : 'Disable Two-Factor Authentication'}
                    </button>
                </div>
            ) : (
                <div>
                    <p className="mb-2 text-yellow-700">2FA is <b>not enabled</b> on your account.</p>
                    <button
                        className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:opacity-60"
                        onClick={handleEnable2FA}
                        disabled={enabling2FA}
                    >
                        {enabling2FA ? 'Enabling...' : 'Enable Two-Factor Authentication'}
                    </button>
                </div>
            )}
        </div>
    );
};

export default TwoFactorSection;

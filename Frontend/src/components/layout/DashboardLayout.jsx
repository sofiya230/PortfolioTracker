import React from 'react';
import PropTypes from 'prop-types';
import Layout from './Layout';

const DashboardLayout = ({ children }) => {
    return (
        <Layout>
            <div className="bg-gradient-to-b from-blue-50 to-white min-h-screen p-4 md:p-6">
                <div className="max-w-7xl mx-auto">
                    {children}
                </div>
            </div>
        </Layout>
    );
};

DashboardLayout.propTypes = {
    children: PropTypes.node.isRequired
};

export default DashboardLayout;
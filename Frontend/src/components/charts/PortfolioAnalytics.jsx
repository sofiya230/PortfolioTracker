import React, { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { portfolioService } from '../../services/portfolioService';
import PriceChart from './PriceChart';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Pie } from 'react-chartjs-2';
import { toast } from 'react-toastify';

ChartJS.register(ArcElement, Tooltip, Legend);


const PortfolioAnalytics = ({ holdings }) => {
    const [activeTab, setActiveTab] = useState('allocation');
    const [analyticsData, setAnalyticsData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

  useEffect(() => {
    if (portfolioId) {
      fetchAnalytics();
    }
  }, [portfolioId]);

  const fetchAnalytics = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const data = await portfolioService.getPortfolioAnalytics(portfolioId);
      setAnalyticsData(data);
    } catch (err) {
      toast.error('Failed to fetch portfolio analytics');
    } finally {
      setLoading(false);
    }
  };

  const getAllocationData = () => {
    if (!analyticsData || !analyticsData.allocation) return null;

    const { allocation } = analyticsData;

    return {
      labels: allocation.map(item => item.type),
      datasets: [
        {
          data: allocation.map(item => item.percentage),
          backgroundColor: [
            'rgba(54, 162, 235, 0.8)',
            'rgba(255, 99, 132, 0.8)',
            'rgba(255, 206, 86, 0.8)',
            'rgba(75, 192, 192, 0.8)',
            'rgba(153, 102, 255, 0.8)',
            'rgba(255, 159, 64, 0.8)',
          ],
          borderColor: [
            'rgba(54, 162, 235, 1)',
            'rgba(255, 99, 132, 1)',
            'rgba(255, 206, 86, 1)',
            'rgba(75, 192, 192, 1)',
            'rgba(153, 102, 255, 1)',
            'rgba(255, 159, 64, 1)',
          ],
          borderWidth: 1,
        },
      ],
    };
  };

  const getPerformanceData = () => {
    if (!analyticsData || !analyticsData.performance) return null;

    const { performance } = analyticsData;
    
    return {
      labels: performance.map(item => item.period),
      datasets: [
        {
          label: 'Portfolio Returns (%)',
          data: performance.map(item => item.return),
          backgroundColor: performance.map(item => 
            item.return >= 0 ? 'rgba(75, 192, 192, 0.8)' : 'rgba(255, 99, 132, 0.8)'
          ),
          borderColor: performance.map(item => 
            item.return >= 0 ? 'rgb(75, 192, 192)' : 'rgb(255, 99, 132)'
          ),
          borderWidth: 1,
        },
        {
          label: 'Benchmark (%)',
          data: performance.map(item => item.benchmark),
          backgroundColor: 'rgba(54, 162, 235, 0.5)',
          borderColor: 'rgb(54, 162, 235)',
          borderWidth: 1,

          type: 'line',
        },
      ],
    };
  };

  const getSectorsData = () => {
    if (!analyticsData || !analyticsData.sectors) return null;

    const { sectors } = analyticsData;

    return {
      labels: sectors.map(item => item.name),
      datasets: [
        {
          data: sectors.map(item => item.weight),
          backgroundColor: [
            'rgba(54, 162, 235, 0.8)',
            'rgba(255, 99, 132, 0.8)',
            'rgba(255, 206, 86, 0.8)',
            'rgba(75, 192, 192, 0.8)',
            'rgba(153, 102, 255, 0.8)',
            'rgba(255, 159, 64, 0.8)',
            'rgba(199, 199, 199, 0.8)',
            'rgba(83, 102, 255, 0.8)',
            'rgba(178, 102, 255, 0.8)',
            'rgba(255, 99, 64, 0.8)',
          ],
          borderWidth: 1,
        },
      ],
    };
  };

  const renderChart = () => {
    if (loading) {
      return (
        <div className="flex justify-center items-center" style={{ height: `${height}px` }}>
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
        </div>
      );
    }

    if (error) {
      return (
        <div className="flex justify-center items-center" style={{ height: `${height}px` }}>
          <p className="text-red-500">{error}</p>
        </div>
      );
    }

    if (!analyticsData) {
      return (
        <div className="flex justify-center items-center" style={{ height: `${height}px` }}>
          <p className="text-gray-500">No analytics data available</p>
        </div>
      );
    }

    switch (activeTab) {
      case 'allocation':
        const allocationData = getAllocationData();
        return allocationData ? (
          <div style={{ height: `${height}px` }}>
            <Pie data={allocationData} options={{ maintainAspectRatio: false }} />
          </div>
        ) : (
          <p className="text-gray-500 text-center">No allocation data available</p>
        );

      case 'performance':
        const performanceData = getPerformanceData();
        return performanceData ? (
          <PriceChart
            title="Portfolio Performance"
            type="bar"
            labels={performanceData.labels}
            datasets={performanceData.datasets}
            height={height}
            options={{
              scales: {
                y: {
                  beginAtZero: true,
                  ticks: {
                    callback: function(value) {
                      return value + '%';
                    },
                  },
                },
              },
            }}
          />
        ) : (
          <p className="text-gray-500 text-center">No performance data available</p>
        );

      case 'sectors':
        const sectorsData = getSectorsData();
        return sectorsData ? (
          <div style={{ height: `${height}px` }}>
            <Pie data={sectorsData} options={{ maintainAspectRatio: false }} />
          </div>
        ) : (
          <p className="text-gray-500 text-center">No sector data available</p>
        );

      default:
        return null;
    }
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h3 className="text-lg font-medium mb-4">Portfolio Analytics</h3>
      
      <div className="flex border-b mb-4">
        <button
          className={`px-4 py-2 font-medium ${
            activeTab === 'allocation'
              ? 'text-blue-600 border-b-2 border-blue-600'
              : 'text-gray-500 hover:text-gray-700'
          }`}
          onClick={() => setActiveTab('allocation')}
        >
          Asset Allocation
        </button>
        <button
          className={`px-4 py-2 font-medium ${
            activeTab === 'performance'
              ? 'text-blue-600 border-b-2 border-blue-600'
              : 'text-gray-500 hover:text-gray-700'
          }`}
          onClick={() => setActiveTab('performance')}
        >
          Performance
        </button>
        <button
          className={`px-4 py-2 font-medium ${
            activeTab === 'sectors'
              ? 'text-blue-600 border-b-2 border-blue-600'
              : 'text-gray-500 hover:text-gray-700'
          }`}
          onClick={() => setActiveTab('sectors')}
        >
          Sectors
        </button>
      </div>

      {renderChart()}
    </div>
  );
};

PortfolioAnalytics.propTypes = {
  portfolioId: PropTypes.string.isRequired,
  height: PropTypes.number
};

export default PortfolioAnalytics;
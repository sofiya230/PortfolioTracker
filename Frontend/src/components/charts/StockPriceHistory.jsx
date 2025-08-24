import React, { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { portfolioService } from '../../services/portfolioService';
import PriceChart from './PriceChart';
import { toast } from 'react-toastify';


const StockPriceHistory = ({ ticker, height = 300 }) => {
    const [priceHistory, setPriceHistory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [timeframe, setTimeframe] = useState('1M');
    const [type, setType] = useState('stock');

  const timeRanges = [
    { value: '1W', label: '1W' },
    { value: '1M', label: '1M' },
    { value: '3M', label: '3M' },
    { value: '6M', label: '6M' },
    { value: '1Y', label: '1Y' },
    { value: '5Y', label: '5Y' },
  ];

  useEffect(() => {
    if (ticker) {
      fetchPriceHistory();
    }
  }, [ticker, timeframe, type]);

  const fetchPriceHistory = async () => {
    if (!ticker) return;
    
    setLoading(true);
    setError(null);
    
    try {
      let data;

      if (type === 'stock') {
        data = await portfolioService.getStockHistory(ticker);
      } else if (type === 'etf') {
        data = await portfolioService.getEtfHistory(ticker);
      } else if (type === 'crypto') {
        data = await portfolioService.getCryptoHistory(ticker);
      }
      
      if (data && data.prices && data.dates) {
        setPriceHistory(data.prices);
        setLabels(data.dates);
      } else {
        setError('No price data available');
      }
    } catch (err) {
        toast.error('Failed to fetch price history');
    } finally {
      setLoading(false);
    }
  };

  const chartData = {
    labels: labels,
    datasets: [
      {
        label: ticker,
        data: priceData,
        borderColor: 'rgb(59, 130, 246)',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        tension: 0.1,
        fill: true,
        pointRadius: 2,
      }
    ]
  };

  const handleTimeRangeChange = (range) => {
    setTimeRange(range);
  };

  return (
    <div className="bg-white rounded-lg shadow p-6 w-full">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-medium">
          {ticker} - Price History {type === 'etf' ? '(ETF)' : type === 'crypto' ? '(Crypto)' : ''}
        </h3>
        
        {showTimeRangeSelector && (
          <div className="flex space-x-1">
            {timeRanges.map((range) => (
              <button
                key={range.value}
                onClick={() => handleTimeRangeChange(range.value)}
                className={`px-2 py-1 text-xs font-medium rounded ${
                  timeRange === range.value
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {range.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {error ? (
        <div className="text-center py-10">
          <p className="text-red-500">{error}</p>
        </div>
      ) : (
        <PriceChart
          type="line"
          labels={labels}
          datasets={chartData.datasets}
          height={height}
          isLoading={loading}
          emptyMessage={`No price data available for ${ticker}`}
        />
      )}
    </div>
  );
};

StockPriceHistory.propTypes = {
  ticker: PropTypes.string.isRequired,
  type: PropTypes.oneOf(['stock', 'etf', 'crypto']),
  height: PropTypes.number,
  showTimeRangeSelector: PropTypes.bool
};

export default StockPriceHistory;
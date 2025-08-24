import React, { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { 
  Chart as ChartJS, 
  CategoryScale, 
  LinearScale, 
  PointElement, 
  LineElement, 
  BarElement,
  Title, 
  Tooltip, 
  Legend,
  Filler
} from 'chart.js';
import { Line, Bar } from 'react-chartjs-2';
import { toast } from 'react-toastify';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler
);


const PriceChart = ({ 
  title = 'Price Chart',
  type = 'line',
  labels = [], 
  datasets = [], 
  options = {},
  height = 300,
  isLoading = false,
  emptyMessage = 'No data available'
}) => {

  const getDefaultOptions = () => {
    const baseOptions = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'top',
        },
        title: {
          display: !!title,
          text: title,
        },
        tooltip: {
          mode: 'index',
          intersect: false,
        },
      },
      scales: {
        x: {
          grid: {
            display: false,
          },
        },
        y: {
          grid: {
            color: 'rgba(0, 0, 0, 0.05)',
          },
          ticks: {
            callback: function(value) {
              return '$' + value.toFixed(2);
            },
          },
        },
      },
    };

    return { ...baseOptions, ...options };
  };

  if (isLoading) {
    return (
      <div className="bg-white rounded-lg shadow p-6 min-h-[300px] flex justify-center items-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (!datasets || datasets.length === 0 || !labels || labels.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow p-6 min-h-[300px] flex flex-col justify-center items-center">
        <p className="text-gray-500">{emptyMessage}</p>
      </div>
    );
  }

  const chartData = {
    labels,
    datasets,
  };

  const chartOptions = getDefaultOptions();

  return (
    <div className="bg-white rounded-lg shadow p-6 overflow-hidden">
      {title && <h3 className="text-lg font-medium mb-4">{title}</h3>}
      <div className="h-full" style={{ height: `${height}px` }}>
        {type === 'line' && <Line options={chartOptions} data={chartData} />}
        {type === 'bar' && <Bar options={chartOptions} data={chartData} />}
      </div>
    </div>
  );
};

PriceChart.propTypes = {
  title: PropTypes.string,
  type: PropTypes.oneOf(['line', 'bar']),
  labels: PropTypes.array,
  datasets: PropTypes.array,
  options: PropTypes.object,
  height: PropTypes.number,
  isLoading: PropTypes.bool,
  emptyMessage: PropTypes.string,
};

export default PriceChart;
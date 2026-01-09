import React from 'react';

const LoadingSpinner = ({ size = 'medium', color = 'primary' }) => {
  const sizeClasses = {
    small: 'w-4 h-4',
    medium: 'w-8 h-8',
    large: 'w-12 h-12',
  };

  const colorClasses = {
    primary: 'border-primary-600',
    white: 'border-white',
    gray: 'border-gray-600',
  };

  return (
    <div
      className={`
        ${sizeClasses[size]} 
        border-2 
        border-t-transparent 
        rounded-full 
        animate-spin
        ${colorClasses[color]}
      `}
    />
  );
};

export default LoadingSpinner;

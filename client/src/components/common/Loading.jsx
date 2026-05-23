import React from 'react';

// Lightweight, optimized performance structural spinner used dynamically for Code-Splitting Suspense Fallbacks
const Loading = () => {
  return (
    <div className="flex items-center justify-center min-h-[60vh] w-full">
      <div className="relative w-12 h-12">
        <div className="absolute w-full h-full border-4 border-brand-100 rounded-full"></div>
        <div className="absolute w-full h-full border-4 border-t-brand-500 rounded-full animate-spin"></div>
      </div>
    </div>
  );
};

export default React.memo(Loading);
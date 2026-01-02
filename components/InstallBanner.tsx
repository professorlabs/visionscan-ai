
import React from 'react';

interface Props {
  onInstall: () => void;
  onClose: () => void;
}

const InstallBanner: React.FC<Props> = ({ onInstall, onClose }) => (
  <div className="bg-indigo-600 text-white py-3 px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 sticky top-16 z-40 animate-slide-down">
    <div className="flex items-center space-x-3 text-sm font-medium">
      <i className="fa-solid fa-mobile-screen-button text-xl"></i>
      <span>Install VisionScan AI for a smoother experience on your home screen.</span>
    </div>
    <div className="flex items-center space-x-3">
      <button 
        onClick={onInstall}
        className="px-4 py-1.5 bg-white text-indigo-600 rounded-full text-sm font-bold shadow-md hover:bg-gray-100 transition-all"
      >
        Install Now
      </button>
      <button onClick={onClose} className="p-1 hover:bg-indigo-500 rounded transition-colors">
        <i className="fa-solid fa-xmark text-lg"></i>
      </button>
    </div>
  </div>
);

export default InstallBanner;

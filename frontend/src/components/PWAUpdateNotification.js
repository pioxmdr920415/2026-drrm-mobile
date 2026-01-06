import React, { useState, useEffect } from 'react';
import { RefreshCw, X } from 'lucide-react';

const PWAUpdateNotification = () => {
  const [showUpdate, setShowUpdate] = useState(false);
  const [waitingWorker, setWaitingWorker] = useState(null);

  useEffect(() => {
    if (!('serviceWorker' in navigator)) return;

    const handleServiceWorkerUpdate = (registration) => {
      if (registration.waiting) {
        setWaitingWorker(registration.waiting);
        setShowUpdate(true);
      }
    };

    // Check for existing service worker updates
    navigator.serviceWorker.ready.then((registration) => {
      handleServiceWorkerUpdate(registration);

      // Listen for new service worker updates
      registration.addEventListener('updatefound', () => {
        const newWorker = registration.installing;

        newWorker.addEventListener('statechange', () => {
          if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
            setWaitingWorker(newWorker);
            setShowUpdate(true);
          }
        });
      });
    });

    // Listen for controlling service worker changes
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      window.location.reload();
    });

    return () => {
      // Cleanup if needed
    };
  }, []);

  const handleUpdate = () => {
    if (!waitingWorker) return;

    // Tell the waiting service worker to skip waiting
    waitingWorker.postMessage({ type: 'SKIP_WAITING' });
  };

  const handleDismiss = () => {
    setShowUpdate(false);
  };

  if (!showUpdate) {
    return null;
  }

  return (
    <div 
      className="fixed top-20 left-4 right-4 md:left-auto md:right-4 md:w-96 z-50 animate-slide-down"
      data-testid="pwa-update-notification"
    >
      <div className="bg-gradient-to-r from-green-500 to-teal-600 rounded-2xl shadow-2xl overflow-hidden">
        <div className="relative p-5 text-white">
          {/* Close button */}
          <button
            onClick={handleDismiss}
            className="absolute top-3 right-3 p-1 rounded-full hover:bg-white/20 transition-colors"
            aria-label="Dismiss update notification"
            data-testid="dismiss-update-notification"
          >
            <X size={18} />
          </button>

          {/* Icon and Title */}
          <div className="flex items-center mb-3">
            <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
              <RefreshCw size={20} />
            </div>
            <div className="ml-3">
              <h3 className="font-bold">Update Available</h3>
            </div>
          </div>

          {/* Description */}
          <p className="text-sm text-white/90 mb-4">
            A new version of the app is available. Update now to get the latest features and improvements.
          </p>

          {/* Update button */}
          <button
            onClick={handleUpdate}
            className="w-full bg-white text-green-600 font-semibold py-2.5 px-4 rounded-xl hover:bg-gray-100 transition-colors flex items-center justify-center space-x-2"
            data-testid="update-app-button"
          >
            <RefreshCw size={18} />
            <span>Update Now</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default PWAUpdateNotification;

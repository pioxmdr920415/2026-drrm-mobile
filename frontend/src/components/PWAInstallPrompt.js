import React, { useState, useEffect } from 'react';
import { X, Download, Smartphone } from 'lucide-react';

const PWAInstallPrompt = () => {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [showInstallPrompt, setShowInstallPrompt] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);

  useEffect(() => {
    // Check if app is already installed
    if (window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone) {
      setIsInstalled(true);
      return;
    }

    // Check if user has dismissed the prompt before
    const dismissed = localStorage.getItem('pwa-install-dismissed');
    if (dismissed) {
      const dismissedTime = parseInt(dismissed);
      const threeDays = 3 * 24 * 60 * 60 * 1000;
      if (Date.now() - dismissedTime < threeDays) {
        return;
      }
    }

    // Listen for the beforeinstallprompt event
    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setShowInstallPrompt(true);
    };

    // Listen for successful installation
    const handleAppInstalled = () => {
      setIsInstalled(true);
      setShowInstallPrompt(false);
      setDeferredPrompt(null);
      localStorage.removeItem('pwa-install-dismissed');
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;

    // Show the install prompt
    deferredPrompt.prompt();

    // Wait for the user's response
    const { outcome } = await deferredPrompt.userChoice;

    if (outcome === 'accepted') {
      console.log('User accepted the install prompt');
    } else {
      console.log('User dismissed the install prompt');
    }

    // Clear the deferred prompt
    setDeferredPrompt(null);
    setShowInstallPrompt(false);
  };

  const handleDismiss = () => {
    setShowInstallPrompt(false);
    localStorage.setItem('pwa-install-dismissed', Date.now().toString());
  };

  if (isInstalled || !showInstallPrompt) {
    return null;
  }

  return (
    <div 
      className="fixed bottom-20 left-4 right-4 md:left-auto md:right-4 md:w-96 z-50 animate-slide-up"
      data-testid="pwa-install-prompt"
    >
      <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl shadow-2xl overflow-hidden">
        <div className="relative p-6 text-white">
          {/* Close button */}
          <button
            onClick={handleDismiss}
            className="absolute top-3 right-3 p-1 rounded-full hover:bg-white/20 transition-colors"
            aria-label="Dismiss install prompt"
            data-testid="dismiss-install-prompt"
          >
            <X size={20} />
          </button>

          {/* Icon */}
          <div className="flex items-center mb-4">
            <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
              <Smartphone size={24} />
            </div>
            <div className="ml-3">
              <h3 className="font-bold text-lg">Install App</h3>
              <p className="text-sm text-white/80">MDRRMO Dashboard</p>
            </div>
          </div>

          {/* Description */}
          <p className="text-sm text-white/90 mb-4">
            Install this app on your device for quick access and offline functionality.
          </p>

          {/* Features */}
          <ul className="text-sm text-white/90 space-y-2 mb-5">
            <li className="flex items-center">
              <span className="w-1.5 h-1.5 bg-white rounded-full mr-2"></span>
              Works offline
            </li>
            <li className="flex items-center">
              <span className="w-1.5 h-1.5 bg-white rounded-full mr-2"></span>
              Faster loading
            </li>
            <li className="flex items-center">
              <span className="w-1.5 h-1.5 bg-white rounded-full mr-2"></span>
              Native app experience
            </li>
          </ul>

          {/* Install button */}
          <button
            onClick={handleInstallClick}
            className="w-full bg-white text-blue-600 font-semibold py-3 px-4 rounded-xl hover:bg-gray-100 transition-colors flex items-center justify-center space-x-2"
            data-testid="install-app-button"
          >
            <Download size={20} />
            <span>Install Now</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default PWAInstallPrompt;

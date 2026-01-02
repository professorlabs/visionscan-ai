
import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, useLocation } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import ToolDetail from './pages/ToolDetail';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import InstallBanner from './components/InstallBanner';

const AppContent: React.FC = () => {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const location = useLocation();

  useEffect(() => {
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    });
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setDeferredPrompt(null);
    }
  };

  // Determine if a tool is currently open to hide the footer
  const isToolOpen = location.pathname.startsWith('/tool/');

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      
      {deferredPrompt && (
        <InstallBanner onInstall={handleInstall} onClose={() => setDeferredPrompt(null)} />
      )}

      <main className="flex-grow">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/tool/:id" element={<ToolDetail />} />
        </Routes>
      </main>

      {!isToolOpen && <Footer />}
    </div>
  );
};

const App: React.FC = () => {
  return (
    <HashRouter>
      <AppContent />
    </HashRouter>
  );
};

export default App;

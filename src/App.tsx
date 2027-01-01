import React, { useState } from 'react';
import { Layout } from './components/Layout';
import { AppProvider } from './context/AppContext';
import { BelajarPage } from './pages/BelajarPage';
import { BerandaPage } from './pages/BerandaPage';
import { DoaPage } from './pages/DoaPage';
import { GamePage } from './pages/GamePage';
import { MutabaahPage } from './pages/MutabaahPage';
import type { GameLaunchPreset, NavTab } from './types/app';

const AppShell: React.FC = () => {
  const [activeTab, setActiveTab] = useState<NavTab>('beranda');
  const [gamePreset, setGamePreset] = useState<GameLaunchPreset | null>(null);

  const handleNavigate = (tab: NavTab, preset?: GameLaunchPreset) => {
    if (preset) {
      setGamePreset(preset);
    }
    setActiveTab(tab);
  };

  return (
    <Layout activeTab={activeTab} onSelectTab={setActiveTab}>
      {activeTab === 'beranda' && <BerandaPage onNavigate={handleNavigate} />}
      {activeTab === 'game' && (
        <GamePage
          preset={gamePreset}
          onClearPreset={() => setGamePreset(null)}
        />
      )}
      {activeTab === 'belajar' && <BelajarPage />}
      {activeTab === 'mutabaah' && (
        <MutabaahPage
          onLaunchGame={(preset) => handleNavigate('game', preset)}
        />
      )}
      {activeTab === 'doa' && <DoaPage />}
    </Layout>
  );
};

export const App: React.FC = () => {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
};

export default App;

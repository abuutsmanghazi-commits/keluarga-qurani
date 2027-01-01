import React, { useState } from 'react';
import { Layout } from './components/Layout';
import { AppProvider } from './context/AppContext';
import { BelajarPage } from './pages/BelajarPage';
import { BerandaPage } from './pages/BerandaPage';
import { DoaPage } from './pages/DoaPage';
import { GamePage } from './pages/GamePage';
import { KhatamPage } from './pages/KhatamPage';
import { MushafPage } from './pages/MushafPage';
import type { GameLaunchPreset, NavTab } from './types/app';

const AppShell: React.FC = () => {
  const [activeTab, setActiveTab] = useState<NavTab>('beranda');
  const [gamePreset, setGamePreset] = useState<GameLaunchPreset | null>(null);
  const [mushafTargetPage, setMushafTargetPage] = useState<number | null>(null);

  const handleNavigate = (tab: NavTab, preset?: GameLaunchPreset) => {
    if (preset) {
      setGamePreset(preset);
    }
    setActiveTab(tab);
  };

  const handleOpenMushafPage = (pageNumber: number) => {
    setMushafTargetPage(pageNumber);
    setActiveTab('mushaf');
  };

  return (
    <Layout activeTab={activeTab} onSelectTab={setActiveTab}>
      {activeTab === 'beranda' && <BerandaPage onNavigate={handleNavigate} />}
      {activeTab === 'khatam' && (
        <KhatamPage
          onLaunchGame={(preset) => handleNavigate('game', preset)}
          onOpenMushafPage={handleOpenMushafPage}
        />
      )}
      {activeTab === 'mushaf' && (
        <MushafPage
          initialPage={mushafTargetPage}
          onClearInitialPage={() => setMushafTargetPage(null)}
        />
      )}
      {activeTab === 'game' && (
        <GamePage
          preset={gamePreset}
          onClearPreset={() => setGamePreset(null)}
        />
      )}
      {activeTab === 'belajar' && <BelajarPage />}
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

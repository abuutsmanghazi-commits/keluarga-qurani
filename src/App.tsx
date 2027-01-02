import React, { useState } from 'react';
import { Layout } from './components/Layout';
import { AppProvider } from './context/AppContext';
import { BelajarPage } from './pages/BelajarPage';
import { BerandaPage } from './pages/BerandaPage';
import { DoaPage } from './pages/DoaPage';
import { GamePage } from './pages/GamePage';
import { HafalanPage } from './pages/HafalanPage';
import { KhatamPage } from './pages/KhatamPage';
import { MushafPage } from './pages/MushafPage';
import { RamadhanQPage } from './pages/RamadhanQPage';
import type { GameLaunchPreset, NavTab } from './types/app';

const AppShell: React.FC = () => {
  const [activeTab, setActiveTab] = useState<NavTab>('beranda');
  const [navHistory, setNavHistory] = useState<NavTab[]>([]);
  const [gamePreset, setGamePreset] = useState<GameLaunchPreset | null>(null);
  const [mushafTargetPage, setMushafTargetPage] = useState<number | null>(null);

  const navigateTo = (tab: NavTab) => {
    if (tab === activeTab) return;
    setNavHistory((prev) => [...prev.slice(-19), activeTab]);
    setActiveTab(tab);
  };

  const handleGoBack = () => {
    if (navHistory.length > 0) {
      const prevTab = navHistory[navHistory.length - 1];
      setNavHistory((prev) => prev.slice(0, -1));
      setActiveTab(prevTab);
    } else if (activeTab !== 'beranda') {
      setActiveTab('beranda');
    }
  };

  const handleNavigate = (tab: NavTab, preset?: GameLaunchPreset) => {
    if (preset) {
      setGamePreset(preset);
    }
    navigateTo(tab);
  };

  const handleOpenMushafPage = (pageNumber: number) => {
    setMushafTargetPage(pageNumber);
    navigateTo('mushaf');
  };

  const previousTab =
    navHistory.length > 0 ? navHistory[navHistory.length - 1] : null;

  return (
    <Layout
      activeTab={activeTab}
      previousTab={previousTab}
      onSelectTab={navigateTo}
      onGoBack={handleGoBack}
    >
      {activeTab === 'beranda' && (
        <BerandaPage
          onNavigate={handleNavigate}
          onOpenMushafPage={handleOpenMushafPage}
        />
      )}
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
      {activeTab === 'hafalan' && (
        <HafalanPage
          onLaunchGame={(preset) => handleNavigate('game', preset)}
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
      {activeTab === 'ramadhan' && (
        <RamadhanQPage onOpenMushafPage={handleOpenMushafPage} />
      )}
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

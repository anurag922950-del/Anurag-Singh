import { useEffect, useState } from 'react';
import { AnimatePresence } from 'motion/react';
import { AmbientPetalsOverlay } from './components/AmbientPetalsOverlay';
import { GardenScreen } from './components/GardenScreen';
import { LetterScreen } from './components/LetterScreen';
import { LoadingScreen } from './components/LoadingScreen';
import { MemoryWallScreen } from './components/MemoryWallScreen';
import { NavigationBar } from './components/NavigationBar';
import { PersonalizeModal } from './components/PersonalizeModal';
import { SurpriseScreen } from './components/SurpriseScreen';
import { WelcomeScreen } from './components/WelcomeScreen';
import type { GiftProgress, GiftSettings, MemoryItem, ScreenId } from './types/gift';
import {
  createDefaultSettings,
  createInitialProgress,
  decodeSettingsFromHash,
  DEFAULT_FLOWERS,
  DEFAULT_MEMORIES,
  formatPossessiveTitle,
  toggleFlowerBloomed,
} from './utils/giftState';
import { musicEngine } from './utils/musicEngine';
import {
  clearStoredSettings,
  loadMemories,
  loadStoredSettings,
  saveMemories,
  saveStoredSettings,
} from './utils/storage';

function getInitialSetup(): {
  settings: GiftSettings;
  autostart: boolean;
} {
  if (typeof window === 'undefined') {
    return { settings: createDefaultSettings(), autostart: false };
  }
  const params = new URLSearchParams(window.location.search);
  const autostart = params.get('autostart') === '1';
  const hashSettings = decodeSettingsFromHash(window.location.hash);
  const settings = hashSettings ?? loadStoredSettings();
  return { settings, autostart };
}

export default function App() {
  const initial = getInitialSetup();
  const [loading, setLoading] = useState(!initial.autostart);
  const [activeScreen, setActiveScreen] = useState<ScreenId>(
    initial.autostart ? 'garden' : 'welcome',
  );
  const [settings, setSettings] = useState<GiftSettings>(initial.settings);
  const [progress, setProgress] = useState<GiftProgress>(createInitialProgress);
  const [memories, setMemories] = useState<MemoryItem[]>(DEFAULT_MEMORIES);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [personalizeOpen, setPersonalizeOpen] = useState(false);

  // Brief poetic loading animation on entry (skipped with ?autostart=1)
  useEffect(() => {
    if (!loading) return;
    const timer = window.setTimeout(() => setLoading(false), 1250);
    return () => window.clearTimeout(timer);
  }, [loading]);

  // Sync document title with personalized name
  useEffect(() => {
    document.title = formatPossessiveTitle(settings.herName);
  }, [settings.herName]);

  // Load persisted friendship memories from IndexedDB
  useEffect(() => {
    let cancelled = false;
    loadMemories().then((loaded) => {
      if (!cancelled) {
        setMemories(loaded);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Clean up audio engine on unmount
  useEffect(() => {
    return () => {
      musicEngine.dispose();
    };
  }, []);

  const handleToggleMusic = () => {
    if (musicPlaying) {
      musicEngine.pause();
      setMusicPlaying(false);
    } else {
      const started = musicEngine.start();
      setMusicPlaying(started);
    }
  };

  const handleOpenSurpriseFromWelcome = () => {
    if (!musicPlaying) {
      const started = musicEngine.start();
      if (started) setMusicPlaying(true);
    }
    setActiveScreen('garden');
  };

  const handleBloomFlower = (flowerId: string) => {
    setProgress((prev) => toggleFlowerBloomed(prev, flowerId));
    musicEngine.playBloomChime();
  };

  const handleAddMemories = (newItems: MemoryItem[]) => {
    setMemories((prev) => {
      const updated = [...prev, ...newItems];
      void saveMemories(updated);
      return updated;
    });
  };

  const handleDeleteMemory = (id: string) => {
    setMemories((prev) => {
      const updated = prev.filter((m) => m.id !== id);
      void saveMemories(updated);
      return updated;
    });
  };

  const handleSaveSettings = (updated: GiftSettings) => {
    setSettings(updated);
    saveStoredSettings(updated);
  };

  const handleResetDefaults = () => {
    const defaults = createDefaultSettings();
    setSettings(defaults);
    clearStoredSettings();
    if (window.location.hash.startsWith('#gift=')) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
  };

  const handleRestartExperience = () => {
    setProgress(createInitialProgress());
    setActiveScreen('welcome');
  };

  return (
    <div
      data-screen={activeScreen}
      className="relative min-h-dvh bg-gradient-to-b from-[#FFF8F5] via-[#FDF0F3] to-[#FCE6EC] text-[#4A2535]"
    >
      <AnimatePresence>{loading && <LoadingScreen herName={settings.herName} />}</AnimatePresence>

      {/* Subtle ambient falling petals on non-3D screens */}
      {activeScreen !== 'garden' && <AmbientPetalsOverlay />}

      <NavigationBar
        herName={settings.herName}
        activeScreen={activeScreen}
        musicPlaying={musicPlaying}
        onNavigate={setActiveScreen}
        onToggleMusic={handleToggleMusic}
        onOpenPersonalize={() => setPersonalizeOpen(true)}
      />

      <main className="relative z-10">
        {activeScreen === 'welcome' && (
          <WelcomeScreen
            herName={settings.herName}
            welcomeSubtitle={settings.welcomeSubtitle}
            onOpenSurprise={handleOpenSurpriseFromWelcome}
            onOpenPersonalize={() => setPersonalizeOpen(true)}
          />
        )}

        {activeScreen === 'garden' && (
          <GardenScreen
            flowers={DEFAULT_FLOWERS}
            flowerMessages={settings.flowerMessages}
            bloomedIds={progress.bloomedFlowerIds}
            onBloomFlower={handleBloomFlower}
            onContinueToLetter={() => setActiveScreen('letter')}
          />
        )}

        {activeScreen === 'letter' && (
          <LetterScreen
            herName={settings.herName}
            senderName={settings.senderName}
            letterMessage={settings.letterMessage}
            isOpened={progress.letterOpened}
            onOpenLetter={() => {
              setProgress((prev) => ({ ...prev, letterOpened: true }));
              musicEngine.playBloomChime();
            }}
            onContinueToMemories={() => setActiveScreen('memories')}
          />
        )}

        {activeScreen === 'memories' && (
          <MemoryWallScreen
            herName={settings.herName}
            memories={memories}
            onAddMemories={handleAddMemories}
            onDeleteMemory={handleDeleteMemory}
            onContinueToSurprise={() => setActiveScreen('surprise')}
          />
        )}

        {activeScreen === 'surprise' && (
          <SurpriseScreen
            herName={settings.herName}
            surpriseMessage={settings.surpriseMessage}
            isOpened={progress.surpriseOpened}
            onOpenSurpriseBox={() => {
              setProgress((prev) => ({ ...prev, surpriseOpened: true }));
              musicEngine.playBloomChime();
            }}
            onRestart={handleRestartExperience}
          />
        )}
      </main>

      <PersonalizeModal
        isOpen={personalizeOpen}
        settings={settings}
        flowers={DEFAULT_FLOWERS}
        onClose={() => setPersonalizeOpen(false)}
        onSave={handleSaveSettings}
        onResetDefaults={handleResetDefaults}
      />
    </div>
  );
}

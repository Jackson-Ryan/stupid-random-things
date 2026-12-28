import React, { useCallback, useEffect, useState } from 'react';
import { WizardProvider } from './context/WizardContext';
import { EntranceOverlay } from './components/EntranceOverlay';
import { LumosCursor } from './components/LumosCursor';
import { Navbar } from './components/Navbar';
import { AudioBar } from './components/AudioBar';
import { GreatHallPage } from './pages/GreatHallPage';
import { MaraudersMapPage } from './pages/MaraudersMapPage';
import { WandVaultPage } from './pages/WandVaultPage';
import { EncyclopediaPage } from './pages/EncyclopediaPage';
import { ArcaneLabPage } from './pages/ArcaneLabPage';
import { SortingHatPage } from './pages/SortingHatPage';
import { ProphetTimelinePage } from './pages/ProphetTimelinePage';
import { DuellingPage } from './pages/DuellingPage';
import { soundEngine } from './audio/soundEngine';

const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');

function readRoutePath(): string {
  const raw = window.location.pathname;
  const stripped = BASE && raw.startsWith(BASE) ? raw.slice(BASE.length) : raw;
  const clean = stripped.replace(/\/+$/, '');
  return clean === '' ? '/' : clean;
}

export default function App() {
  const [route, setRoute] = useState<string>(() => readRoutePath());
  const isTwinPortal =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('portal') === 'twin';
  const [entered, setEntered] = useState<boolean>(isTwinPortal);

  useEffect(() => {
    const onPop = () => setRoute(readRoutePath());
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  // Global magical click chime on interactive elements
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (target.closest('button, a, select, input[type="range"], input[type="color"]')) {
        soundEngine.playClick();
      }
    };
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, []);

  const navigate = useCallback((pathAndQuery: string) => {
    const [pathOnly, search] = pathAndQuery.split('?');
    const normalized = pathOnly.startsWith('/') ? pathOnly : `/${pathOnly}`;
    const fullUrl = `${BASE}${normalized === '/' ? '/' : normalized}${search ? `?${search}` : ''}`;

    const commit = () => {
      window.history.pushState({}, '', fullUrl);
      setRoute(normalized === '' ? '/' : normalized);
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    };

    const doc = document as Document & { startViewTransition?: (cb: () => void) => void };
    if (typeof doc.startViewTransition === 'function') {
      doc.startViewTransition(commit);
    } else {
      commit();
    }
  }, []);

  if (isTwinPortal) {
    return (
      <WizardProvider>
        <LumosCursor />
        <ArcaneLabPage isTwinPortal />
      </WizardProvider>
    );
  }

  let page: React.ReactNode;
  switch (route) {
    case '/marauders-map':
      page = <MaraudersMapPage onNavigate={navigate} />;
      break;
    case '/wands':
      page = <WandVaultPage />;
      break;
    case '/encyclopedia':
      page = <EncyclopediaPage onNavigate={navigate} />;
      break;
    case '/magic-lab':
      page = <ArcaneLabPage />;
      break;
    case '/sorting':
      page = <SortingHatPage />;
      break;
    case '/prophet':
      page = <ProphetTimelinePage />;
      break;
    case '/duelling':
      page = <DuellingPage />;
      break;
    default:
      page = <GreatHallPage onNavigate={navigate} />;
  }

  return (
    <WizardProvider>
      <LumosCursor />
      {!entered && <EntranceOverlay onEnter={() => setEntered(true)} />}
      <Navbar currentPath={route} onNavigate={navigate} />
      <main>{page}</main>
      <AudioBar />
    </WizardProvider>
  );
}

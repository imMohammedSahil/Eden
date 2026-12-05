import { useState, useCallback, useEffect } from 'react';
import { Routes, Route, useNavigate, useMatch, useLocation } from 'react-router-dom';
import AppShell from './components/layout/AppShell';
import EdenHome from './components/home/EdenHome';
import LandingPage from './components/home/LandingPage';
import { pingBackend } from './services/api';
import ReportDashboard from './components/ReportDashboard';
import { useOperationHistory } from './hooks/useOperationHistory';
import CommandPalette from './components/CommandPalette';
import OperationsDirectory from './components/OperationsDirectory';
import ResearchLibrary from './components/ResearchLibrary';
import PipelinePreview from './components/PipelinePreview';
import { AmbientSoundProvider, AmbientSoundPill } from './components/AmbientSoundButton';
import CustomCursor from './components/CustomCursor';
import { attachGlobalHeavyGsapScroll } from './utils/heavyGsapScroll';
import './index.css';

// ── Operation page: report bento dashboard ────────────────────────────────────
function OperationPage() {
  const navigate = useNavigate();
  const handleReset = useCallback(() => navigate('/app'), [navigate]);
  return <ReportDashboard onReset={handleReset} />;
}

// ── Root: shell + routing ─────────────────────────────────────────────────────
function App() {
  const { operations, addOperation, clearHistory } = useOperationHistory();
  const [isPaletteOpen, setIsPaletteOpen] = useState(false);

  // Derive active operation id from the current route
  const operationMatch = useMatch('/operation/:id');
  const activeId = operationMatch?.params?.id ?? null;

  // Global ⌘K / Ctrl+K listener
  useEffect(() => {
    // Pre-warm backend on initial mount (prevents cold starts on Render)
    pingBackend();

    const handler = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  const { pathname } = useLocation();
  const homeRootMatch = useMatch('/');
  const homeAppMatch = useMatch('/app');
  const previewMatch = useMatch('/preview');
  const previewPipelineMatch = useMatch('/preview-pipeline');
  const isHomeRoute = !!homeRootMatch || !!homeAppMatch;
  const isFullBleedRoute = isHomeRoute || !!operationMatch || !!previewMatch || !!previewPipelineMatch;

  // Keep browser tab title descriptive for every route
  useEffect(() => {
    if (homeRootMatch) {
      document.title = 'Eden — Independent Verification & Investigation';
    } else if (homeAppMatch) {
      document.title = 'Eden — Workspace';
    } else if (activeId) {
      document.title = `Eden — Dossier #${activeId}`;
    } else if (pathname === '/operations') {
      document.title = 'Eden — Investigations';
    } else if (pathname === '/library') {
      document.title = 'Eden — Research Library';
    } else if (pathname === '/preview' || pathname === '/preview-pipeline') {
      document.title = 'Eden — Pipeline Preview';
    } else {
      document.title = 'Eden';
    }
  }, [pathname, homeRootMatch, homeAppMatch, activeId]);

  // Apply the shared heavy GSAP scroll physics across all non-landing routes
  // (LandingPage manages its own internal scroll container with ScrollTrigger).
  useEffect(() => {
    if (homeRootMatch) return;
    return attachGlobalHeavyGsapScroll({
      wheelMultiplier: 0.56,
      alpha: 0.036,
      maxLead: 210,
      maxStepPerFrame: 11,
    });
  }, [homeRootMatch]);

  return (
    <AmbientSoundProvider>
      {isFullBleedRoute ? (
        <Routes>
          <Route
            path="/"
            element={<LandingPage />}
          />
          <Route
            path="/app"
            element={
              <EdenHome
                addOperation={addOperation}
                operations={operations}
                onOpenPalette={() => setIsPaletteOpen(true)}
              />
            }
          />
          <Route path="/operation/:id" element={<OperationPage />} />
          <Route path="/preview" element={<PipelinePreview />} />
          <Route path="/preview-pipeline" element={<PipelinePreview />} />
        </Routes>
      ) : (
        <AppShell
          operations={operations}
          activeId={activeId}
          onClearHistory={clearHistory}
          onOpenPalette={() => setIsPaletteOpen(true)}
        >
          <Routes>
            <Route path="/operations" element={<OperationsDirectory operations={operations} />} />
            <Route path="/library" element={<ResearchLibrary />} />
          </Routes>
        </AppShell>
      )}
      <CommandPalette
        isOpen={isPaletteOpen}
        onClose={() => setIsPaletteOpen(false)}
        operations={operations}
        onClearHistory={clearHistory}
      />
      {!activeId && (
        <AmbientSoundPill
          variant="floating"
          placement={
            homeRootMatch
              ? 'beside-landing-nav'
              : homeAppMatch
              ? 'beside-app-nav'
              : 'top-right'
          }
        />
      )}
      <CustomCursor />
    </AmbientSoundProvider>
  );
}

export default App;
// Global layout initialized.
// SysMonitorHUD mounted.
import { useState, useCallback, useEffect } from 'react';
import { Routes, Route, useNavigate, useMatch } from 'react-router-dom';
import AppShell from './components/layout/AppShell';
import EdenHome from './components/home/EdenHome';
import { pingBackend } from './services/api';
import ReportDashboard from './components/ReportDashboard';
import { useOperationHistory } from './hooks/useOperationHistory';
import CommandPalette from './components/CommandPalette';
import OperationsDirectory from './components/OperationsDirectory';
import ResearchLibrary from './components/ResearchLibrary';
import PipelinePreview from './components/PipelinePreview';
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

  const homeRootMatch = useMatch('/');
  const homeAppMatch = useMatch('/app');
  const isHomeRoute = !!homeRootMatch || !!homeAppMatch;
  const isFullBleedRoute = isHomeRoute || !!operationMatch;

  return (
    <>
      {isFullBleedRoute ? (
        <Routes>
          <Route
            path="/"
            element={
              <EdenHome
                addOperation={addOperation}
                operations={operations}
                onOpenPalette={() => setIsPaletteOpen(true)}
              />
            }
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
            <Route path="/preview" element={<PipelinePreview />} />
            <Route path="/preview-pipeline" element={<PipelinePreview />} />
          </Routes>
        </AppShell>
      )}
      <CommandPalette
        isOpen={isPaletteOpen}
        onClose={() => setIsPaletteOpen(false)}
        operations={operations}
        onClearHistory={clearHistory}
      />
    </>
  );
}

export default App;
// Global layout initialized.
// SysMonitorHUD mounted.
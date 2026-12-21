import {useEffect, useState} from 'react';
import JSZip from 'jszip';
import {
  Smartphone,
  Palette,
  LayoutGrid,
  Code2,
  Download,
} from 'lucide-react';
import type {
  AppCategory,
  LauncherApp,
  LauncherConfig,
  LauncherFolder,
  QuickNote,
  StudioTab,
} from './types/launcher';
import {
  DEFAULT_APPS,
  DEFAULT_CONFIG,
  DEFAULT_FOLDERS,
  DEFAULT_NOTES,
  WALLPAPERS,
} from './data/defaults';
import {generateAndroidProject} from './data/androidProjectGenerator';
import {PhoneLauncher} from './components/PhoneLauncher';
import {StudioSidebar} from './components/StudioSidebar';
import {AndroidCodeExplorer} from './components/AndroidCodeExplorer';

const STORAGE_KEY = 'kenji_home_studio_v1';

interface PersistedState {
  config: LauncherConfig;
  apps: LauncherApp[];
  folders: LauncherFolder[];
  notes: QuickNote[];
}

function loadInitialState(): PersistedState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        config: DEFAULT_CONFIG,
        apps: DEFAULT_APPS,
        folders: DEFAULT_FOLDERS,
        notes: DEFAULT_NOTES,
      };
    }
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      config: {...DEFAULT_CONFIG, ...(parsed.config ?? {})},
      apps: Array.isArray(parsed.apps) && parsed.apps.length > 0 ? parsed.apps : DEFAULT_APPS,
      folders: Array.isArray(parsed.folders) ? parsed.folders : DEFAULT_FOLDERS,
      notes: Array.isArray(parsed.notes) ? parsed.notes : DEFAULT_NOTES,
    };
  } catch {
    return {
      config: DEFAULT_CONFIG,
      apps: DEFAULT_APPS,
      folders: DEFAULT_FOLDERS,
      notes: DEFAULT_NOTES,
    };
  }
}

export default function App() {
  const initial = loadInitialState();
  const [config, setConfig] = useState<LauncherConfig>(initial.config);
  const [apps, setApps] = useState<LauncherApp[]>(initial.apps);
  const [folders, setFolders] = useState<LauncherFolder[]>(initial.folders);
  const [notes, setNotes] = useState<QuickNote[]>(initial.notes);

  const [studioTab, setStudioTab] = useState<StudioTab>('preview');
  const [inspectorMode, setInspectorMode] = useState<'appearance' | 'layout' | 'widgets' | 'apps'>(
    'appearance',
  );
  const [phonePage, setPhonePage] = useState<'home' | 'widgets'>('home');
  const [exporting, setExporting] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      const payload: PersistedState = {config, apps, folders, notes};
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [config, apps, folders, notes]);

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(id);
  }, [toast]);

  const showToast = (message: string) => setToast(message);

  const handleSelectStudioTab = (tab: StudioTab) => {
    setStudioTab(tab);
    if (tab === 'appearance') {
      setInspectorMode('appearance');
      setPhonePage('home');
    } else if (tab === 'widgets') {
      setInspectorMode('widgets');
      setPhonePage('widgets');
    } else if (tab === 'preview') {
      setInspectorMode('layout');
      setPhonePage('home');
    }
  };

  const handleChangeConfig = (patch: Partial<LauncherConfig>) => {
    setConfig((prev) => ({...prev, ...patch}));
  };

  const handleTogglePinHome = (appId: string) => {
    setApps((prev) =>
      prev.map((app) =>
        app.id === appId
          ? {
              ...app,
              pinnedOnHome: !app.pinnedOnHome,
              folderId: !app.pinnedOnHome ? null : app.folderId,
              hidden: false,
            }
          : app,
      ),
    );
  };

  const handleToggleDock = (appId: string) => {
    setApps((prev) => {
      const target = prev.find((a) => a.id === appId);
      if (!target) return prev;
      if (target.inDock) {
        return prev.map((a) => (a.id === appId ? {...a, inDock: false, pinnedOnHome: true} : a));
      }
      const currentDock = prev.filter((a) => a.inDock && !a.hidden);
      if (currentDock.length >= config.dockSize) {
        showToast(`Dock complet (${config.dockSize} icônes max)`);
        return prev;
      }
      return prev.map((a) =>
        a.id === appId
          ? {...a, inDock: true, pinnedOnHome: false, folderId: null, hidden: false}
          : a,
      );
    });
  };

  const handleToggleHidden = (appId: string) => {
    setApps((prev) =>
      prev.map((app) =>
        app.id === appId
          ? {
              ...app,
              hidden: !app.hidden,
              inDock: !app.hidden ? false : app.inDock,
              pinnedOnHome: !app.hidden ? false : app.pinnedOnHome,
            }
          : app,
      ),
    );
  };

  const handleMoveToFolder = (appId: string, folderId: string | null) => {
    setApps((prev) =>
      prev.map((app) =>
        app.id === appId
          ? {
              ...app,
              folderId,
              pinnedOnHome: folderId ? false : true,
              inDock: folderId ? false : app.inDock,
              hidden: false,
            }
          : app,
      ),
    );
  };

  const handleReorderApps = (sourceId: string, targetId: string) => {
    setApps((prev) => {
      const source = prev.find((a) => a.id === sourceId);
      const target = prev.find((a) => a.id === targetId);
      if (!source || !target) return prev;
      return prev.map((app) => {
        if (app.id === sourceId) return {...app, order: target.order};
        if (app.id === targetId) return {...app, order: source.order};
        return app;
      });
    });
  };

  const handleCreateFolder = (name: string) => {
    const id = `folder-${Date.now()}`;
    setFolders((prev) => [...prev, {id, name, order: 50 + prev.length}]);
    showToast(`Dossier « ${name} » créé`);
  };

  const handleDeleteFolder = (folderId: string) => {
    setFolders((prev) => prev.filter((f) => f.id !== folderId));
    setApps((prev) =>
      prev.map((app) => (app.folderId === folderId ? {...app, folderId: null} : app)),
    );
  };

  const handleAddCustomApp = (payload: {
    name: string;
    packageName: string;
    category: AppCategory;
    iconKey: string;
    bgColor: string;
  }) => {
    const newApp: LauncherApp = {
      id: `custom-${Date.now()}`,
      name: payload.name,
      packageName: payload.packageName,
      category: payload.category,
      iconKey: payload.iconKey,
      bgColor: payload.bgColor,
      fgColor: '#FFFFFF',
      pinnedOnHome: true,
      inDock: false,
      hidden: false,
      folderId: null,
      order: Math.max(...apps.map((a) => a.order), 20) + 1,
    };
    setApps((prev) => [...prev, newApp]);
    showToast(`« ${payload.name} » ajouté à l’accueil`);
  };

  const handleAddNote = (text: string) => {
    setNotes((prev) => [{id: `note-${Date.now()}`, text, done: false}, ...prev]);
  };

  const handleToggleNote = (id: string) => {
    setNotes((prev) => prev.map((n) => (n.id === id ? {...n, done: !n.done} : n)));
  };

  const handleDeleteNote = (id: string) => {
    setNotes((prev) => prev.filter((n) => n.id !== id));
  };

  const handleResetAll = () => {
    setConfig(DEFAULT_CONFIG);
    setApps(DEFAULT_APPS);
    setFolders(DEFAULT_FOLDERS);
    setNotes(DEFAULT_NOTES);
    setPhonePage('home');
    showToast('Paramètres par défaut restaurés');
  };

  const handleExportZip = async () => {
    setExporting(true);
    try {
      const zip = new JSZip();
      const files = generateAndroidProject(config, apps);
      for (const file of files) {
        zip.file(
          file.path,
          file.content,
          file.path === 'gradlew' ? {unixPermissions: '755'} : undefined,
        );
      }
      const blob = await zip.generateAsync({type: 'blob', platform: 'UNIX'});
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const slug = (config.launcherName || 'kenji-home')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-');
      a.href = url;
      a.download = `${slug}-android.zip`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast('Projet Android téléchargé');
    } catch {
      showToast('Échec de la génération du fichier ZIP');
    } finally {
      setExporting(false);
    }
  };

  const currentWallpaper =
    WALLPAPERS.find((w) => w.id === config.wallpaperId) ?? WALLPAPERS[0];

  const navItems: {id: StudioTab; label: string}[] = [
    {id: 'preview', label: 'Aperçu'},
    {id: 'appearance', label: 'Apparence'},
    {id: 'widgets', label: 'Widgets'},
    {id: 'code', label: 'Code Android'},
  ];

  const themeLabels: Record<LauncherConfig['themeMode'], string> = {
    dark: 'Sombre',
    light: 'Clair',
    glass: 'Verre',
    minimal: 'Épuré',
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F4F1] text-[#14161A]">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 bg-[#F4F4F1]/90 backdrop-blur-md border-b border-[#E5E5E0]">
        <div className="max-w-7xl mx-auto px-5 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single text wordmark */}
          <button
            type="button"
            onClick={() => handleSelectStudioTab('preview')}
            className="text-lg font-bold tracking-tight text-[#14161A] font-display whitespace-nowrap shrink-0 cursor-pointer"
          >
            Kenji Home
          </button>

          {/* Zone 2: 4 single-line text nav links */}
          <nav
            className="hidden md:flex items-center gap-7 text-sm font-medium"
            aria-label="Navigation principale"
          >
            {navItems.map((item) => {
              const active = studioTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectStudioTab(item.id)}
                  className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'border-[#14161A] text-[#14161A]'
                      : 'border-transparent text-[#5A606B] hover:text-[#14161A]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action */}
          <button
            type="button"
            onClick={handleExportZip}
            disabled={exporting}
            style={{backgroundColor: config.accentHex}}
            className="px-4 py-2 rounded-lg text-xs font-medium text-white hover:opacity-92 transition-opacity whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
          >
            <Download className="w-3.5 h-3.5" />
            {exporting ? 'Export...' : 'Exporter ZIP'}
          </button>
        </div>
      </header>

      {/* Main Studio Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-5 sm:px-6 pt-7 pb-24 md:pb-12">
        {studioTab === 'code' ? (
          <AndroidCodeExplorer
            config={config}
            apps={apps}
            onExportZip={handleExportZip}
            exporting={exporting}
          />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* Left Column: Editorial Lead + Live Customization Inspector */}
            <section className="lg:col-span-6 xl:col-span-7 flex flex-col gap-6 order-2 lg:order-1">
              <div className="max-w-xl">
                <h1 className="text-[clamp(1.75rem,3vw,2.5rem)] leading-[1.15] font-semibold tracking-tight text-[#14161A] font-display [text-wrap:balance]">
                  {config.launcherName || 'Kenji Home'}, pensé pour l’essentiel
                </h1>
                <p className="text-[15px] leading-relaxed text-[#525866] mt-3">
                  Testez votre écran d’accueil, vos dossiers, le tiroir d’applications et vos
                  widgets directement sur le téléphone, puis exportez le code Android Kotlin prêt
                  pour Android Studio.
                </p>
                {/* Clean unboxed metadata separators */}
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#6B7280] mt-4 tabular-nums">
                  <span>Thème {themeLabels[config.themeMode]}</span>
                  <span aria-hidden="true">·</span>
                  <span>
                    Grille {config.gridColumns} × {config.gridRows}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{currentWallpaper.name}</span>
                  <span aria-hidden="true">·</span>
                  <span>{apps.filter((a) => !a.hidden).length} applications</span>
                </div>
              </div>

              <StudioSidebar
                mode={inspectorMode}
                onModeChange={setInspectorMode}
                config={config}
                apps={apps}
                folders={folders}
                onChangeConfig={handleChangeConfig}
                onCreateFolder={handleCreateFolder}
                onDeleteFolder={handleDeleteFolder}
                onAddCustomApp={handleAddCustomApp}
                onToggleHidden={handleToggleHidden}
                onResetAll={handleResetAll}
              />
            </section>

            {/* Right Column: Live Interactive Smartphone Stage */}
            <section
              className="lg:col-span-6 xl:col-span-5 flex flex-col items-center lg:sticky lg:top-24 order-1 lg:order-2"
              aria-label="Simulateur interactif Android"
            >
              <PhoneLauncher
                config={config}
                apps={apps}
                folders={folders}
                notes={notes}
                activePage={phonePage}
                onPageChange={setPhonePage}
                onTogglePinHome={handleTogglePinHome}
                onToggleDock={handleToggleDock}
                onToggleHidden={handleToggleHidden}
                onMoveToFolder={handleMoveToFolder}
                onReorderApps={handleReorderApps}
                onAddNote={handleAddNote}
                onToggleNote={handleToggleNote}
                onDeleteNote={handleDeleteNote}
                onOpenStudioSettings={() => {
                  setStudioTab('appearance');
                  setInspectorMode('appearance');
                }}
                onDrawerViewModeChange={(mode) => handleChangeConfig({drawerViewMode: mode})}
              />
              <p className="text-xs text-[#6B7280] mt-4 text-center">
                Glissez les icônes pour réorganiser · Clic droit pour les options · Balayez vers le
                haut pour le tiroir
              </p>
            </section>
          </div>
        )}
      </main>

      {/* Mobile Bottom Navigation Bar (≤15% viewport height, ≥44px touch targets) */}
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 h-16 bg-[#F4F4F1]/95 backdrop-blur-md border-t border-[#E5E5E0] grid grid-cols-4 items-center px-1"
        aria-label="Navigation mobile"
      >
        {(
          [
            {id: 'preview', label: 'Aperçu', icon: Smartphone},
            {id: 'appearance', label: 'Apparence', icon: Palette},
            {id: 'widgets', label: 'Widgets', icon: LayoutGrid},
            {id: 'code', label: 'Code', icon: Code2},
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          const active = studioTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelectStudioTab(item.id)}
              style={active ? {color: config.accentHex} : undefined}
              className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium cursor-pointer ${
                active ? '' : 'text-[#5A606B]'
              }`}
            >
              <Icon className="w-5 h-5" strokeWidth={active ? 2.2 : 1.75} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Quiet Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl bg-[#14161A] text-white text-xs font-medium shadow-lg whitespace-nowrap"
        >
          {toast}
        </div>
      )}
    </div>
  );
}

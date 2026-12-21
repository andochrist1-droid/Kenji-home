import {useEffect, useMemo, useRef, useState} from 'react';
import {
  Wifi,
  Signal,
  BatteryFull,
  Search,
  ChevronUp,
  X,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  RotateCcw,
  Plus,
  Check,
  Trash2,
  Eye,
  EyeOff,
  LayoutGrid,
  List,
  CloudSun,
  Calendar,
  MoreHorizontal,
} from 'lucide-react';
import type {
  AppCategory,
  LauncherApp,
  LauncherConfig,
  LauncherFolder,
  QuickNote,
} from '../types/launcher';
import {
  APP_CATEGORIES,
  SAMPLE_TRACKS,
  WALLPAPERS,
  getShapeRadiusClass,
} from '../data/defaults';
import {IconGlyph} from './IconGlyph';
import {SimulatedAppView} from './SimulatedAppView';

interface PhoneLauncherProps {
  config: LauncherConfig;
  apps: LauncherApp[];
  folders: LauncherFolder[];
  notes: QuickNote[];
  activePage: 'home' | 'widgets';
  onPageChange: (page: 'home' | 'widgets') => void;
  onTogglePinHome: (appId: string) => void;
  onToggleDock: (appId: string) => void;
  onToggleHidden: (appId: string) => void;
  onMoveToFolder: (appId: string, folderId: string | null) => void;
  onReorderApps: (sourceId: string, targetId: string) => void;
  onAddNote: (text: string) => void;
  onToggleNote: (id: string) => void;
  onDeleteNote: (id: string) => void;
  onOpenStudioSettings: () => void;
  onDrawerViewModeChange: (mode: 'grid' | 'list') => void;
}

export function PhoneLauncher({
  config,
  apps,
  folders,
  notes,
  activePage,
  onPageChange,
  onTogglePinHome,
  onToggleDock,
  onToggleHidden,
  onMoveToFolder,
  onReorderApps,
  onAddNote,
  onToggleNote,
  onDeleteNote,
  onOpenStudioSettings,
  onDrawerViewModeChange,
}: PhoneLauncherProps) {
  const [now, setNow] = useState(() => new Date());
  const [wallpaperFailed, setWallpaperFailed] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [homeSearch, setHomeSearch] = useState('');
  const [drawerSearch, setDrawerSearch] = useState('');
  const [drawerCategory, setDrawerCategory] = useState<'Toutes' | AppCategory>('Toutes');
  const [showHiddenInDrawer, setShowHiddenInDrawer] = useState(false);
  const [openFolderId, setOpenFolderId] = useState<string | null>(null);
  const [activeAppId, setActiveAppId] = useState<string | null>(null);
  const [draggedAppId, setDraggedAppId] = useState<string | null>(null);
  const [contextMenuAppId, setContextMenuAppId] = useState<string | null>(null);

  // Interactive Focus Timer widget state
  const [secondsLeft, setSecondsLeft] = useState(config.focusMinutes * 60);
  const [timerRunning, setTimerRunning] = useState(false);

  // Interactive Music widget state
  const [trackIndex, setTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [trackProgress, setTrackProgress] = useState(64);

  // Quick Note inline state
  const [noteInput, setNoteInput] = useState('');

  // Touch gesture tracking for swipe up drawer / swipe left-right pages
  const touchStartY = useRef<number | null>(null);
  const touchStartX = useRef<number | null>(null);

  const wallpaper = useMemo(
    () => WALLPAPERS.find((w) => w.id === config.wallpaperId) ?? WALLPAPERS[0],
    [config.wallpaperId],
  );

  useEffect(() => {
    setWallpaperFailed(false);
  }, [config.wallpaperId]);

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (!timerRunning) {
      setSecondsLeft(config.focusMinutes * 60);
    }
  }, [config.focusMinutes]);

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  useEffect(() => {
    if (!isPlaying) return;
    const current = SAMPLE_TRACKS[trackIndex];
    const id = window.setInterval(() => {
      setTrackProgress((prev) => {
        if (prev >= current.durationSec) {
          setTrackIndex((i) => (i + 1) % SAMPLE_TRACKS.length);
          return 0;
        }
        return prev + 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [isPlaying, trackIndex]);

  // Determine effective foreground contrast tone inside the launcher screen
  const isLightTheme =
    config.themeMode === 'light' ||
    (config.themeMode === 'minimal' && wallpaper.tone === 'light' && config.wallpaperDim < 35);

  const fgPrimary = isLightTheme ? 'text-[#14161A]' : 'text-white';
  const fgMuted = isLightTheme ? 'text-[#14161A]/65' : 'text-white/70';

  const glassSurface =
    config.themeMode === 'glass'
      ? isLightTheme
        ? 'bg-white/65 backdrop-blur-xl border border-white/60'
        : 'bg-white/14 backdrop-blur-xl border border-white/20'
      : config.themeMode === 'light'
        ? 'bg-white/80 backdrop-blur-md border border-black/8'
        : config.themeMode === 'minimal'
          ? isLightTheme
            ? 'bg-[#14161A]/6 border border-[#14161A]/10'
            : 'bg-white/6 border border-white/12'
          : 'bg-[#101318]/65 backdrop-blur-lg border border-white/12';

  const dockApps = useMemo(
    () =>
      apps
        .filter((a) => a.inDock && !a.hidden)
        .sort((a, b) => a.order - b.order)
        .slice(0, config.dockSize),
    [apps, config.dockSize],
  );

  const homeApps = useMemo(() => {
    const query = homeSearch.trim().toLowerCase();
    const list = apps.filter((a) => a.pinnedOnHome && !a.inDock && !a.folderId && !a.hidden);
    if (!query) return list.sort((a, b) => a.order - b.order);
    return apps
      .filter((a) => !a.hidden && a.name.toLowerCase().includes(query))
      .sort((a, b) => a.name.localeCompare(b.name, 'fr'));
  }, [apps, homeSearch]);

  const drawerApps = useMemo(() => {
    const query = drawerSearch.trim().toLowerCase();
    return apps
      .filter((a) => (showHiddenInDrawer ? a.hidden : !a.hidden))
      .filter((a) => drawerCategory === 'Toutes' || a.category === drawerCategory)
      .filter((a) => !query || a.name.toLowerCase().includes(query) || a.packageName.toLowerCase().includes(query))
      .sort((a, b) => a.name.localeCompare(b.name, 'fr'));
  }, [apps, drawerCategory, drawerSearch, showHiddenInDrawer]);

  const hiddenCount = useMemo(() => apps.filter((a) => a.hidden).length, [apps]);
  const openFolder = useMemo(
    () => folders.find((f) => f.id === openFolderId) ?? null,
    [folders, openFolderId],
  );
  const folderApps = useMemo(
    () => (openFolder ? apps.filter((a) => a.folderId === openFolder.id && !a.hidden) : []),
    [apps, openFolder],
  );
  const activeApp = useMemo(
    () => apps.find((a) => a.id === activeAppId) ?? null,
    [apps, activeAppId],
  );

  const timeString = now.toLocaleTimeString('fr-FR', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: !config.clock24h,
  });

  const dateString = now.toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

  const formattedTimer = `${String(Math.floor(secondsLeft / 60)).padStart(2, '0')}:${String(
    secondsLeft % 60,
  ).padStart(2, '0')}`;

  const currentTrack = SAMPLE_TRACKS[trackIndex];
  const radiusClass = getShapeRadiusClass(config.iconShape);
  const isTextOnly = config.iconStyle === 'text-only';
  const showMinimalList = isTextOnly && activePage === 'home' && !homeSearch.trim();

  const renderAppIcon = (app: LauncherApp, sizeOverride?: number) => {
    const size = sizeOverride ?? config.iconSize;
    const isMonochrome = config.iconStyle === 'monochrome' || config.themeMode === 'minimal';
    const bg = isMonochrome
      ? isLightTheme
        ? 'rgba(20,22,26,0.10)'
        : 'rgba(255,255,255,0.14)'
      : app.bgColor;
    const fg = isMonochrome ? (isLightTheme ? '#14161A' : '#FFFFFF') : app.fgColor;

    return (
      <div
        className={`relative flex items-center justify-center shrink-0 transition-transform duration-150 group-hover:scale-[1.04] group-active:scale-95 ${radiusClass} ${
          isMonochrome ? 'backdrop-blur-md border border-current/12' : 'shadow-sm'
        }`}
        style={{
          width: `${size}px`,
          height: `${size}px`,
          backgroundColor: bg,
          color: fg,
        }}
      >
        <IconGlyph
          iconKey={app.iconKey}
          className={size >= 52 ? 'w-6 h-6' : 'w-5 h-5'}
          strokeWidth={isMonochrome ? 1.65 : 1.9}
        />
        {config.showNotifications && app.notificationCount && app.notificationCount > 0 && (
          <span
            className="absolute -top-1 -right-1 min-w-[16px] h-[16px] px-1 rounded-full text-[9px] font-semibold text-white flex items-center justify-center tabular-nums shadow-sm"
            style={{backgroundColor: config.accentHex}}
          >
            {app.notificationCount}
          </span>
        )}
      </div>
    );
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    if (!config.enableGestures || drawerOpen || activeApp) return;
    touchStartY.current = e.touches[0].clientY;
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!config.enableGestures || touchStartY.current === null || touchStartX.current === null) {
      return;
    }
    const dy = touchStartY.current - e.changedTouches[0].clientY;
    const dx = touchStartX.current - e.changedTouches[0].clientX;
    if (Math.abs(dy) > 55 && Math.abs(dy) > Math.abs(dx) && dy > 0) {
      setDrawerOpen(true);
    } else if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy)) {
      onPageChange(dx > 0 ? 'widgets' : 'home');
    }
    touchStartY.current = null;
    touchStartX.current = null;
  };

  const handleHomeReset = () => {
    setActiveAppId(null);
    setDrawerOpen(false);
    setOpenFolderId(null);
    setContextMenuAppId(null);
    onPageChange('home');
  };

  const handleQuickNoteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = noteInput.trim();
    if (!trimmed) return;
    onAddNote(trimmed);
    setNoteInput('');
  };

  const formatSeconds = (sec: number) =>
    `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;

  return (
    <div className="relative mx-auto w-[348px] sm:w-[364px] h-[720px] sm:h-[744px] rounded-[46px] bg-[#16181D] p-[10px] shadow-[0_28px_70px_-24px_rgba(15,18,24,0.48)] ring-1 ring-black/20 select-none">
      {/* Subtle hardware side buttons */}
      <span className="absolute -right-[2px] top-36 w-[3px] h-14 rounded-r bg-[#2B2F38]" aria-hidden="true" />
      <span className="absolute -left-[2px] top-28 w-[3px] h-10 rounded-l bg-[#2B2F38]" aria-hidden="true" />
      <span className="absolute -left-[2px] top-42 w-[3px] h-10 rounded-l bg-[#2B2F38]" aria-hidden="true" />

      {/* Inner Display Screen */}
      <div
        className="relative w-full h-full rounded-[36px] overflow-hidden flex flex-col"
        style={{background: wallpaper.fallbackGradient}}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        onClick={() => contextMenuAppId && setContextMenuAppId(null)}
      >
        {/* Generated Wallpaper Background */}
        {wallpaper.imageUrl && !wallpaperFailed && (
          <img
            src={wallpaper.imageUrl}
            alt={`Fond d'écran ${wallpaper.name}`}
            referrerPolicy="no-referrer"
            onError={() => setWallpaperFailed(true)}
            className="absolute inset-0 w-full h-full object-cover pointer-events-none"
          />
        )}

        {/* Adaptive contrast dim scrim */}
        <div
          className="absolute inset-0 pointer-events-none transition-opacity duration-200"
          style={{
            backgroundColor: isLightTheme
              ? `rgba(250, 249, 246, ${config.wallpaperDim / 100})`
              : `rgba(8, 11, 16, ${config.wallpaperDim / 100})`,
          }}
        />

        {/* Android Status Bar + Punch Hole Camera */}
        <div className={`relative z-20 flex items-center justify-between px-6 pt-3 pb-1 text-[11px] font-medium ${fgPrimary}`}>
          <span className="tabular-nums w-12">{timeString}</span>
          <div className="w-3.5 h-3.5 rounded-full bg-[#090A0C] ring-1 ring-white/10" aria-hidden="true" />
          <div className="flex items-center gap-1.5 w-12 justify-end opacity-90">
            <Signal className="w-3 h-3" strokeWidth={2} />
            <Wifi className="w-3 h-3" strokeWidth={2} />
            <BatteryFull className="w-3.5 h-3.5" strokeWidth={1.8} />
          </div>
        </div>

        {/* Main Home / Widgets Viewport */}
        <div className="relative z-10 flex-1 flex flex-col overflow-hidden px-4 pt-2 pb-2">
          {activePage === 'home' ? (
            <div className="flex-1 flex flex-col justify-between overflow-hidden">
              {/* Top Zone: Widget + optional top search */}
              <div className="flex flex-col gap-3">
                {/* Clock / Focus / Minimal Widget */}
                <div className={`px-1.5 pt-2 pb-1 ${fgPrimary}`}>
                  {config.widgetStyle === 'clock-weather' && (
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-[44px] leading-none font-semibold tracking-tight tabular-nums font-display">
                          {timeString}
                        </p>
                        <p className={`text-xs capitalize mt-1.5 ${fgMuted}`}>
                          {config.greetingName ? `${config.greetingName} · ` : ''}
                          {dateString}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onPageChange('widgets')}
                        className={`mt-1 px-2.5 py-1.5 rounded-xl flex items-center gap-1.5 text-xs font-medium cursor-pointer transition-transform active:scale-95 ${glassSurface}`}
                        aria-label="Ouvrir le panneau de widgets"
                      >
                        <CloudSun className="w-3.5 h-3.5" style={{color: config.accentHex}} />
                        <span className="tabular-nums">18°</span>
                      </button>
                    </div>
                  )}

                  {config.widgetStyle === 'focus' && (
                    <div className={`rounded-2xl p-3.5 flex items-center justify-between ${glassSurface}`}>
                      <div>
                        <p className="text-2xl font-semibold tabular-nums leading-tight font-display">
                          {timeString}
                        </p>
                        <p className={`text-[11px] capitalize mt-0.5 ${fgMuted}`}>{dateString}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          onPageChange('widgets');
                        }}
                        className="px-3 py-2 rounded-xl text-white text-xs font-medium tabular-nums cursor-pointer transition-transform active:scale-95"
                        style={{backgroundColor: config.accentHex}}
                      >
                        Focus {formattedTimer}
                      </button>
                    </div>
                  )}

                  {config.widgetStyle === 'minimal' && (
                    <div className="pt-3 pb-1 text-center">
                      <p className="text-[48px] leading-none font-medium tracking-tight tabular-nums font-display">
                        {timeString}
                      </p>
                      <p className={`text-xs capitalize mt-2 ${fgMuted}`}>
                        {config.greetingName || config.launcherName} · {dateString}
                      </p>
                    </div>
                  )}
                </div>

                {/* Top Search Bar */}
                {config.searchBarPosition === 'top' && (
                  <div className={`flex items-center gap-2 h-10 px-3 rounded-2xl ${glassSurface} ${fgPrimary}`}>
                    <Search className="w-3.5 h-3.5 opacity-70 shrink-0" />
                    <input
                      type="text"
                      value={homeSearch}
                      onChange={(e) => setHomeSearch(e.target.value)}
                      placeholder="Rechercher une application..."
                      className="flex-1 bg-transparent text-xs outline-none placeholder:opacity-55"
                    />
                    {homeSearch && (
                      <button
                        type="button"
                        onClick={() => setHomeSearch('')}
                        className="p-1 opacity-70 hover:opacity-100 cursor-pointer"
                        aria-label="Effacer la recherche"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Middle Zone: Apps & Folders (Grid OR Minimal Text-Only List) */}
              <div className="flex-1 overflow-y-auto phone-scroll my-3 flex flex-col justify-end">
                {showMinimalList ? (
                  <div className="flex flex-col gap-1.5 px-2 pb-2">
                    {homeApps.map((app) => (
                      <button
                        key={app.id}
                        type="button"
                        onClick={() => setActiveAppId(app.id)}
                        className={`text-left py-1.5 px-2 rounded-xl flex items-center justify-between transition-colors hover:bg-current/8 cursor-pointer ${fgPrimary}`}
                      >
                        <span className="text-[19px] font-medium tracking-tight font-display">
                          {app.name}
                        </span>
                        {config.showNotifications && app.notificationCount ? (
                          <span
                            className="text-[11px] font-semibold tabular-nums"
                            style={{color: config.accentHex}}
                          >
                            {app.notificationCount}
                          </span>
                        ) : null}
                      </button>
                    ))}
                    {folders.map((folder) => (
                      <button
                        key={folder.id}
                        type="button"
                        onClick={() => setOpenFolderId(folder.id)}
                        className={`text-left py-1.5 px-2 rounded-xl flex items-center justify-between transition-colors hover:bg-current/8 cursor-pointer ${fgPrimary}`}
                      >
                        <span className="text-[19px] font-medium tracking-tight font-display opacity-85">
                          {folder.name}
                        </span>
                        <span className={`text-xs ${fgMuted}`}>Dossier</span>
                      </button>
                    ))}
                  </div>
                ) : (
                  <div
                    className="grid gap-x-2 gap-y-4 pb-1"
                    style={{
                      gridTemplateColumns: `repeat(${config.gridColumns}, minmax(0, 1fr))`,
                    }}
                  >
                    {homeApps.map((app) => (
                      <div
                        key={app.id}
                        draggable={!homeSearch}
                        onDragStart={() => setDraggedAppId(app.id)}
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={() => {
                          if (draggedAppId && draggedAppId !== app.id) {
                            onReorderApps(draggedAppId, app.id);
                          }
                          setDraggedAppId(null);
                        }}
                        onContextMenu={(e) => {
                          e.preventDefault();
                          setContextMenuAppId(app.id);
                        }}
                        className="relative flex flex-col items-center group"
                      >
                        <button
                          type="button"
                          onClick={() => setActiveAppId(app.id)}
                          className="flex flex-col items-center gap-1.5 cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-white/70 rounded-xl p-0.5"
                          title={`Ouvrir ${app.name} (glisser pour réorganiser)`}
                        >
                          {renderAppIcon(app)}
                          {config.showLabels && (
                            <span
                              className={`text-[11px] leading-tight text-center truncate max-w-[66px] drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)] ${
                                isLightTheme ? 'drop-shadow-none font-medium' : ''
                              } ${fgPrimary}`}
                            >
                              {app.name}
                            </span>
                          )}
                        </button>

                        {/* Context menu popover on right-click */}
                        {contextMenuAppId === app.id && (
                          <div
                            onClick={(e) => e.stopPropagation()}
                            className="absolute bottom-full mb-1 z-30 w-36 rounded-xl bg-[#181C22] text-white border border-white/15 shadow-xl p-1 text-[11px]"
                          >
                            <button
                              type="button"
                              onClick={() => {
                                onToggleDock(app.id);
                                setContextMenuAppId(null);
                              }}
                              className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-white/10 cursor-pointer"
                            >
                              {app.inDock ? 'Retirer du dock' : 'Mettre au dock'}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                onTogglePinHome(app.id);
                                setContextMenuAppId(null);
                              }}
                              className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-white/10 cursor-pointer"
                            >
                              Retirer de l’accueil
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                onToggleHidden(app.id);
                                setContextMenuAppId(null);
                              }}
                              className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-white/10 text-red-300 cursor-pointer"
                            >
                              Masquer
                            </button>
                          </div>
                        )}
                      </div>
                    ))}

                    {/* Smart Folders on Home Screen */}
                    {!homeSearch &&
                      folders.map((folder) => {
                        const inner = apps.filter((a) => a.folderId === folder.id && !a.hidden);
                        return (
                          <button
                            key={folder.id}
                            type="button"
                            onClick={() => setOpenFolderId(folder.id)}
                            className="flex flex-col items-center gap-1.5 group cursor-pointer outline-none p-0.5"
                          >
                            <div
                              className={`grid grid-cols-2 gap-1 p-1.5 transition-transform duration-150 group-hover:scale-[1.04] ${radiusClass} ${glassSurface}`}
                              style={{
                                width: `${config.iconSize}px`,
                                height: `${config.iconSize}px`,
                              }}
                            >
                              {inner.slice(0, 4).map((item) => (
                                <span
                                  key={item.id}
                                  className="rounded-[5px] flex items-center justify-center"
                                  style={{
                                    backgroundColor:
                                      config.iconStyle === 'monochrome'
                                        ? isLightTheme
                                          ? 'rgba(20,22,26,0.16)'
                                          : 'rgba(255,255,255,0.2)'
                                        : item.bgColor,
                                    color: item.fgColor,
                                  }}
                                >
                                  <IconGlyph iconKey={item.iconKey} className="w-2.5 h-2.5" strokeWidth={2.2} />
                                </span>
                              ))}
                            </div>
                            {config.showLabels && (
                              <span
                                className={`text-[11px] leading-tight truncate max-w-[66px] ${
                                  isLightTheme ? 'font-medium' : 'drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)]'
                                } ${fgPrimary}`}
                              >
                                {folder.name}
                              </span>
                            )}
                          </button>
                        );
                      })}
                  </div>
                )}

                {homeSearch && homeApps.length === 0 && (
                  <p className={`text-xs text-center py-6 ${fgMuted}`}>
                    Aucune application trouvée pour « {homeSearch} ».
                  </p>
                )}
              </div>

              {/* Bottom Search Bar */}
              {config.searchBarPosition === 'bottom' && (
                <div className={`mb-2.5 flex items-center gap-2 h-10 px-3.5 rounded-2xl ${glassSurface} ${fgPrimary}`}>
                  <Search className="w-3.5 h-3.5 opacity-70 shrink-0" />
                  <input
                    type="text"
                    value={homeSearch}
                    onChange={(e) => setHomeSearch(e.target.value)}
                    placeholder="Rechercher dans Kenji Home..."
                    className="flex-1 bg-transparent text-xs outline-none placeholder:opacity-55"
                  />
                  {homeSearch ? (
                    <button
                      type="button"
                      onClick={() => setHomeSearch('')}
                      className="p-1 opacity-70 hover:opacity-100 cursor-pointer"
                      aria-label="Effacer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setDrawerOpen(true)}
                      className="text-[11px] opacity-75 hover:opacity-100 cursor-pointer whitespace-nowrap"
                    >
                      Tout voir
                    </button>
                  )}
                </div>
              )}
            </div>
          ) : (
            /* Page 2: Interactive Widgets & Productivity */
            <div className="flex-1 overflow-y-auto phone-scroll flex flex-col gap-3 pt-1 pb-3">
              <div className={`px-1 ${fgPrimary}`}>
                <h3 className="text-lg font-semibold font-display">Widgets</h3>
                <p className={`text-xs ${fgMuted}`}>Productivité quotidienne</p>
              </div>

              {/* Pomodoro Focus Widget */}
              <div className={`rounded-2xl p-4 flex flex-col gap-3 ${glassSurface} ${fgPrimary}`}>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold">Concentration</span>
                  <span className={`text-[11px] tabular-nums ${fgMuted}`}>
                    Session {config.focusMinutes} min
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-3xl font-semibold tabular-nums font-display">
                    {formattedTimer}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setTimerRunning(false);
                        setSecondsLeft(config.focusMinutes * 60);
                      }}
                      className="w-9 h-9 rounded-xl bg-current/10 hover:bg-current/15 flex items-center justify-center cursor-pointer"
                      aria-label="Réinitialiser le minuteur"
                    >
                      <RotateCcw className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setTimerRunning((v) => !v)}
                      style={{backgroundColor: config.accentHex}}
                      className="h-9 px-3.5 rounded-xl text-white text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer active:scale-95 transition-transform"
                    >
                      {timerRunning ? (
                        <>
                          <Pause className="w-3.5 h-3.5" />
                          Pause
                        </>
                      ) : (
                        <>
                          <Play className="w-3.5 h-3.5" />
                          Démarrer
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {/* Music Player Widget */}
              <div className={`rounded-2xl p-4 flex flex-col gap-2.5 ${glassSurface} ${fgPrimary}`}>
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold truncate">{currentTrack.title}</p>
                    <p className={`text-xs truncate ${fgMuted}`}>{currentTrack.artist}</p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setTrackIndex((i) => (i - 1 + SAMPLE_TRACKS.length) % SAMPLE_TRACKS.length);
                        setTrackProgress(0);
                      }}
                      className="w-8 h-8 rounded-lg hover:bg-current/10 flex items-center justify-center cursor-pointer"
                      aria-label="Piste précédente"
                    >
                      <SkipBack className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsPlaying((p) => !p)}
                      style={{backgroundColor: config.accentHex}}
                      className="w-8 h-8 rounded-lg text-white flex items-center justify-center cursor-pointer active:scale-95 transition-transform"
                      aria-label={isPlaying ? 'Pause' : 'Lecture'}
                    >
                      {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setTrackIndex((i) => (i + 1) % SAMPLE_TRACKS.length);
                        setTrackProgress(0);
                      }}
                      className="w-8 h-8 rounded-lg hover:bg-current/10 flex items-center justify-center cursor-pointer"
                      aria-label="Piste suivante"
                    >
                      <SkipForward className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`text-[10px] tabular-nums ${fgMuted}`}>
                    {formatSeconds(trackProgress)}
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={currentTrack.durationSec}
                    value={trackProgress}
                    onChange={(e) => setTrackProgress(Number(e.target.value))}
                    className="flex-1 h-1 accent-current cursor-pointer"
                    aria-label="Progression de la lecture"
                  />
                  <span className={`text-[10px] tabular-nums ${fgMuted}`}>
                    {formatSeconds(currentTrack.durationSec)}
                  </span>
                </div>
              </div>

              {/* Weather & Next Event Pair */}
              <div className="grid grid-cols-2 gap-2.5">
                <div className={`rounded-2xl p-3.5 ${glassSurface} ${fgPrimary}`}>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className={`text-[11px] ${fgMuted}`}>Météo</span>
                    <CloudSun className="w-4 h-4" style={{color: config.accentHex}} />
                  </div>
                  <p className="text-2xl font-semibold tabular-nums font-display">18°</p>
                  <p className={`text-[11px] mt-0.5 ${fgMuted}`}>Ciel dégagé</p>
                </div>
                <div className={`rounded-2xl p-3.5 ${glassSurface} ${fgPrimary}`}>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className={`text-[11px] ${fgMuted}`}>Agenda</span>
                    <Calendar className="w-4 h-4" style={{color: config.accentHex}} />
                  </div>
                  <p className="text-sm font-semibold leading-snug">Point produit</p>
                  <p className={`text-[11px] mt-0.5 tabular-nums ${fgMuted}`}>14:30 – 15:15</p>
                </div>
              </div>

              {/* Quick Notes Widget */}
              <div className={`rounded-2xl p-3.5 flex flex-col gap-2.5 ${glassSurface} ${fgPrimary}`}>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold">Notes rapides</span>
                  <span className={`text-[11px] tabular-nums ${fgMuted}`}>{notes.length}</span>
                </div>
                <form onSubmit={handleQuickNoteSubmit} className="flex gap-1.5">
                  <input
                    type="text"
                    value={noteInput}
                    onChange={(e) => setNoteInput(e.target.value)}
                    placeholder="Ajouter une note..."
                    className="flex-1 h-8 px-2.5 rounded-lg bg-current/8 text-xs outline-none placeholder:opacity-55"
                  />
                  <button
                    type="submit"
                    style={{backgroundColor: config.accentHex}}
                    className="w-8 h-8 rounded-lg text-white flex items-center justify-center shrink-0 cursor-pointer"
                    aria-label="Ajouter"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </form>
                <div className="flex flex-col gap-1.5">
                  {notes.slice(0, 4).map((note) => (
                    <div key={note.id} className="flex items-center gap-2 text-xs py-0.5">
                      <button
                        type="button"
                        onClick={() => onToggleNote(note.id)}
                        style={
                          note.done
                            ? {backgroundColor: config.accentHex, borderColor: config.accentHex}
                            : undefined
                        }
                        className={`w-4 h-4 rounded border shrink-0 flex items-center justify-center cursor-pointer ${
                          note.done ? 'text-white' : 'border-current/35'
                        }`}
                        aria-label="Basculer l'état de la note"
                      >
                        {note.done && <Check className="w-2.5 h-2.5" />}
                      </button>
                      <span className={`flex-1 truncate ${note.done ? 'line-through opacity-50' : ''}`}>
                        {note.text}
                      </span>
                      <button
                        type="button"
                        onClick={() => onDeleteNote(note.id)}
                        className="opacity-45 hover:opacity-100 cursor-pointer"
                        aria-label="Supprimer"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Page Indicator & Drawer Trigger */}
        <div className={`relative z-10 flex items-center justify-center gap-3 pb-2 ${fgPrimary}`}>
          <button
            type="button"
            onClick={() => onPageChange('home')}
            className={`px-2 py-0.5 rounded-full text-[10px] font-medium transition-opacity cursor-pointer ${
              activePage === 'home' ? 'opacity-100 bg-current/15' : 'opacity-50 hover:opacity-80'
            }`}
          >
            Accueil
          </button>
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="p-1 opacity-75 hover:opacity-100 transition-transform hover:-translate-y-0.5 cursor-pointer"
            aria-label="Ouvrir le tiroir d'applications"
          >
            <ChevronUp className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onPageChange('widgets')}
            className={`px-2 py-0.5 rounded-full text-[10px] font-medium transition-opacity cursor-pointer ${
              activePage === 'widgets' ? 'opacity-100 bg-current/15' : 'opacity-50 hover:opacity-80'
            }`}
          >
            Widgets
          </button>
        </div>

        {/* Fixed Bottom Dock */}
        <div className="relative z-10 px-3 pb-1.5">
          <div
            className={`rounded-[24px] px-2.5 py-2.5 grid gap-1.5 items-center ${glassSurface}`}
            style={{
              gridTemplateColumns: `repeat(${Math.max(dockApps.length, 1)}, minmax(0, 1fr))`,
            }}
          >
            {dockApps.map((app) => (
              <button
                key={app.id}
                type="button"
                onClick={() => setActiveAppId(app.id)}
                className="flex flex-col items-center justify-center group cursor-pointer outline-none"
                title={app.name}
                aria-label={app.name}
              >
                {renderAppIcon(app, Math.min(config.iconSize, 48))}
              </button>
            ))}
          </div>
        </div>

        {/* Android Gesture Home Bar */}
        <div className={`relative z-20 py-2 flex justify-center ${fgPrimary}`}>
          <button
            type="button"
            onClick={handleHomeReset}
            className="w-28 h-1 rounded-full bg-current opacity-40 hover:opacity-75 transition-opacity cursor-pointer"
            aria-label="Accueil Kenji Home"
          />
        </div>

        {/* Smart Folder Overlay */}
        {openFolder && (
          <div
            className="absolute inset-0 z-30 bg-black/45 backdrop-blur-sm flex items-center justify-center p-5"
            onClick={() => setOpenFolderId(null)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className={`w-full rounded-[28px] p-5 shadow-2xl ${
                isLightTheme
                  ? 'bg-white/95 text-[#14161A] border border-black/10'
                  : 'bg-[#171B22]/95 text-white border border-white/15'
              }`}
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-semibold font-display">{openFolder.name}</h3>
                <button
                  type="button"
                  onClick={() => setOpenFolderId(null)}
                  className="p-1.5 rounded-lg hover:bg-current/10 cursor-pointer"
                  aria-label="Fermer le dossier"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              {folderApps.length === 0 ? (
                <p className="text-xs opacity-65 text-center py-6">
                  Ce dossier est vide. Ajoutez des applis depuis le tiroir.
                </p>
              ) : (
                <div className="grid grid-cols-3 gap-x-2 gap-y-4">
                  {folderApps.map((app) => (
                    <button
                      key={app.id}
                      type="button"
                      onClick={() => {
                        setOpenFolderId(null);
                        setActiveAppId(app.id);
                      }}
                      className="flex flex-col items-center gap-1.5 group cursor-pointer"
                    >
                      {renderAppIcon(app, 48)}
                      <span className="text-[11px] truncate max-w-[72px]">{app.name}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Slide-Up App Drawer Sheet */}
        {drawerOpen && (
          <div
            className={`absolute inset-0 z-30 flex flex-col pt-9 transition-opacity duration-200 ${
              isLightTheme ? 'bg-[#F5F5F2]/96 text-[#14161A]' : 'bg-[#0F1217]/95 text-white'
            } backdrop-blur-xl`}
            role="dialog"
            aria-label="Tiroir d'applications"
          >
            {/* Grab Handle & Header */}
            <div className="px-4 pb-2 flex flex-col gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="mx-auto w-10 h-1 rounded-full bg-current opacity-30 hover:opacity-60 cursor-pointer"
                aria-label="Fermer le tiroir"
              />
              <div className="flex items-center justify-between">
                <h3 className="text-base font-semibold font-display">
                  {showHiddenInDrawer ? 'Applications masquées' : 'Applications'}
                </h3>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setShowHiddenInDrawer((v) => !v)}
                    className={`h-8 px-2 rounded-lg text-[11px] font-medium flex items-center gap-1 cursor-pointer ${
                      showHiddenInDrawer ? 'bg-current/15' : 'opacity-70 hover:opacity-100'
                    }`}
                    title="Afficher les applications masquées"
                  >
                    {showHiddenInDrawer ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                    {hiddenCount > 0 && <span className="tabular-nums">{hiddenCount}</span>}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onDrawerViewModeChange(config.drawerViewMode === 'grid' ? 'list' : 'grid')
                    }
                    className="w-8 h-8 rounded-lg hover:bg-current/10 flex items-center justify-center cursor-pointer"
                    aria-label="Changer l'affichage"
                  >
                    {config.drawerViewMode === 'grid' ? (
                      <List className="w-4 h-4" />
                    ) : (
                      <LayoutGrid className="w-4 h-4" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setDrawerOpen(false)}
                    className="w-8 h-8 rounded-lg hover:bg-current/10 flex items-center justify-center cursor-pointer"
                    aria-label="Fermer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Drawer Search Input */}
              <div
                className={`flex items-center gap-2 h-10 px-3 rounded-xl ${
                  isLightTheme ? 'bg-black/6' : 'bg-white/10'
                }`}
              >
                <Search className="w-3.5 h-3.5 opacity-60 shrink-0" />
                <input
                  type="text"
                  value={drawerSearch}
                  onChange={(e) => setDrawerSearch(e.target.value)}
                  placeholder="Filtrer les applications..."
                  className="flex-1 bg-transparent text-xs outline-none placeholder:opacity-55"
                />
                {drawerSearch && (
                  <button
                    type="button"
                    onClick={() => setDrawerSearch('')}
                    className="p-0.5 opacity-65 hover:opacity-100 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Category Filter Tabs */}
              <div className="flex items-center gap-1 overflow-x-auto phone-scroll pb-0.5">
                {APP_CATEGORIES.map((category) => {
                  const active = drawerCategory === category;
                  return (
                    <button
                      key={category}
                      type="button"
                      onClick={() => setDrawerCategory(category)}
                      style={active ? {backgroundColor: config.accentHex} : undefined}
                      className={`px-2.5 py-1.5 rounded-lg text-[11px] font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                        active
                          ? 'text-white'
                          : isLightTheme
                            ? 'bg-black/5 text-[#14161A]/75 hover:bg-black/10'
                            : 'bg-white/8 text-white/75 hover:bg-white/14'
                      }`}
                    >
                      {category}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Apps Collection */}
            <div className="flex-1 overflow-y-auto phone-scroll px-4 py-3">
              {drawerApps.length === 0 ? (
                <p className="text-xs opacity-60 text-center py-10">
                  {showHiddenInDrawer
                    ? 'Aucune application masquée.'
                    : 'Aucune application ne correspond à ce filtre.'}
                </p>
              ) : config.drawerViewMode === 'grid' ? (
                <div className="grid grid-cols-4 gap-x-2 gap-y-4">
                  {drawerApps.map((app) => (
                    <button
                      key={app.id}
                      type="button"
                      onClick={() => setActiveAppId(app.id)}
                      className="flex flex-col items-center gap-1.5 group cursor-pointer"
                    >
                      {renderAppIcon(app, 46)}
                      <span className="text-[11px] leading-tight text-center truncate max-w-[64px]">
                        {app.name}
                      </span>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col divide-y divide-current/8">
                  {drawerApps.map((app) => (
                    <div
                      key={app.id}
                      className="flex items-center gap-3 py-2.5"
                    >
                      <button
                        type="button"
                        onClick={() => setActiveAppId(app.id)}
                        className="flex items-center gap-3 flex-1 min-w-0 text-left cursor-pointer"
                      >
                        {renderAppIcon(app, 38)}
                        <div className="min-w-0">
                          <p className="text-sm font-medium truncate">{app.name}</p>
                          <p className="text-[11px] opacity-55 truncate">{app.category}</p>
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveAppId(app.id)}
                        className="p-2 rounded-lg opacity-60 hover:opacity-100 hover:bg-current/10 cursor-pointer"
                        aria-label={`Options pour ${app.name}`}
                      >
                        <MoreHorizontal className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Bottom bar inside drawer */}
            <div className="py-2 flex justify-center shrink-0">
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="w-28 h-1 rounded-full bg-current opacity-35 hover:opacity-65 cursor-pointer"
                aria-label="Fermer le tiroir d'applications"
              />
            </div>
          </div>
        )}

        {/* Active Simulated App Screen */}
        {activeApp && (
          <SimulatedAppView
            app={activeApp}
            config={config}
            folders={folders}
            notes={notes}
            now={now}
            onClose={() => setActiveAppId(null)}
            onTogglePinHome={onTogglePinHome}
            onToggleDock={onToggleDock}
            onToggleHidden={onToggleHidden}
            onMoveToFolder={onMoveToFolder}
            onOpenStudioSettings={onOpenStudioSettings}
            onAddNote={onAddNote}
            onToggleNote={onToggleNote}
            onDeleteNote={onDeleteNote}
          />
        )}
      </div>
    </div>
  );
}

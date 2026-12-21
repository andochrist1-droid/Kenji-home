import {useState} from 'react';
import {Plus, RotateCcw, Trash2, Eye} from 'lucide-react';
import type {
  AppCategory,
  IconShape,
  IconStyle,
  LauncherApp,
  LauncherConfig,
  LauncherFolder,
  SearchBarPosition,
  ThemeMode,
  WidgetStyle,
} from '../types/launcher';
import {ACCENTS, APP_CATEGORIES, WALLPAPERS} from '../data/defaults';
import {AVAILABLE_ICON_KEYS} from './IconGlyph';

type InspectorMode = 'layout' | 'appearance' | 'widgets' | 'apps';

interface StudioSidebarProps {
  mode: InspectorMode;
  onModeChange: (mode: InspectorMode) => void;
  config: LauncherConfig;
  apps: LauncherApp[];
  folders: LauncherFolder[];
  onChangeConfig: (patch: Partial<LauncherConfig>) => void;
  onCreateFolder: (name: string) => void;
  onDeleteFolder: (folderId: string) => void;
  onAddCustomApp: (payload: {
    name: string;
    packageName: string;
    category: AppCategory;
    iconKey: string;
    bgColor: string;
  }) => void;
  onToggleHidden: (appId: string) => void;
  onResetAll: () => void;
}

const INSPECTOR_TABS: {id: InspectorMode; label: string}[] = [
  {id: 'appearance', label: 'Apparence'},
  {id: 'layout', label: 'Disposition'},
  {id: 'widgets', label: 'Widgets'},
  {id: 'apps', label: 'Applis'},
];

export function StudioSidebar({
  mode,
  onModeChange,
  config,
  apps,
  folders,
  onChangeConfig,
  onCreateFolder,
  onDeleteFolder,
  onAddCustomApp,
  onToggleHidden,
  onResetAll,
}: StudioSidebarProps) {
  const [folderName, setFolderName] = useState('');
  const [customAppName, setCustomAppName] = useState('');
  const [customAppPkg, setCustomAppPkg] = useState('');
  const [customCategory, setCustomCategory] = useState<AppCategory>('Outils');
  const [customIconKey, setCustomIconKey] = useState('compass');
  const [customColor, setCustomColor] = useState(config.accentHex);

  const hiddenApps = apps.filter((a) => a.hidden);

  const handleFolderSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = folderName.trim();
    if (!trimmed) return;
    onCreateFolder(trimmed);
    setFolderName('');
  };

  const handleAppSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const name = customAppName.trim();
    if (!name) return;
    const slug = name
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]/g, '');
    onAddCustomApp({
      name,
      packageName: customAppPkg.trim() || `com.kenji.app.${slug || 'custom'}`,
      category: customCategory,
      iconKey: customIconKey,
      bgColor: customColor,
    });
    setCustomAppName('');
    setCustomAppPkg('');
  };

  const segBtn = (active: boolean) =>
    `flex-1 py-2 px-2.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
      active
        ? 'bg-white text-[#14161A] shadow-sm'
        : 'text-[#5A606B] hover:text-[#14161A]'
    }`;

  return (
    <div className="bg-white rounded-2xl border border-[#E5E5E0] flex flex-col overflow-hidden">
      {/* Segmented Inspector Tabs */}
      <div className="p-2 border-b border-[#ECECE8] bg-[#FAF9F7]">
        <div className="flex items-center gap-1 p-1 rounded-xl bg-[#EFEEEA]">
          {INSPECTOR_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => onModeChange(tab.id)}
              className={segBtn(mode === tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Body Controls */}
      <div className="p-5 flex flex-col gap-6">
        {mode === 'appearance' && (
          <>
            {/* Theme mode */}
            <div className="flex flex-col gap-2.5">
              <label className="text-xs font-semibold text-[#14161A]">Thème du lanceur</label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1 bg-[#F3F2EE] rounded-xl">
                {(
                  [
                    {id: 'dark', label: 'Sombre'},
                    {id: 'light', label: 'Clair'},
                    {id: 'glass', label: 'Verre'},
                    {id: 'minimal', label: 'Épuré'},
                  ] as {id: ThemeMode; label: string}[]
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onChangeConfig({themeMode: item.id})}
                    className={segBtn(config.themeMode === item.id)}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Wallpaper selector */}
            <div className="flex flex-col gap-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#14161A]">Fond d’écran</span>
                <span className="text-xs text-[#6B7280] tabular-nums">
                  Voile {config.wallpaperDim}%
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                {WALLPAPERS.map((wp) => {
                  const selected = config.wallpaperId === wp.id;
                  return (
                    <button
                      key={wp.id}
                      type="button"
                      onClick={() => onChangeConfig({wallpaperId: wp.id})}
                      className={`group flex flex-col text-left gap-1.5 cursor-pointer outline-none`}
                    >
                      <div
                        className={`relative w-full aspect-[3/4] rounded-xl overflow-hidden transition-all ${
                          selected
                            ? 'ring-2 ring-offset-2 ring-[#14161A]'
                            : 'ring-1 ring-black/10 group-hover:ring-black/25'
                        }`}
                        style={{background: wp.fallbackGradient}}
                      >
                        {wp.imageUrl && (
                          <img
                            src={wp.imageUrl}
                            alt={wp.name}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        )}
                      </div>
                      <span className="text-[11px] font-medium text-[#14161A] truncate">
                        {wp.name}
                      </span>
                    </button>
                  );
                })}
              </div>
              <input
                type="range"
                min={0}
                max={65}
                value={config.wallpaperDim}
                onChange={(e) => onChangeConfig({wallpaperDim: Number(e.target.value)})}
                className="w-full accent-[#14161A] cursor-pointer mt-1"
                aria-label="Intensité du voile de contraste"
              />
            </div>

            {/* Accent Color */}
            <div className="flex flex-col gap-2.5">
              <span className="text-xs font-semibold text-[#14161A]">Couleur d’accentuation</span>
              <div className="flex items-center gap-2.5 flex-wrap">
                {ACCENTS.map((accent) => {
                  const selected = config.accentHex.toLowerCase() === accent.hex.toLowerCase();
                  return (
                    <button
                      key={accent.id}
                      type="button"
                      onClick={() => onChangeConfig({accentHex: accent.hex})}
                      className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                        selected
                          ? 'border-[#14161A] bg-[#F6F6F3] text-[#14161A]'
                          : 'border-[#E5E5E0] text-[#5A606B] hover:border-[#C9C9C2]'
                      }`}
                    >
                      <span
                        className="w-3 h-3 rounded-full shrink-0"
                        style={{backgroundColor: accent.hex}}
                        aria-hidden="true"
                      />
                      {accent.name}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Icon Style */}
            <div className="flex flex-col gap-2.5">
              <span className="text-xs font-semibold text-[#14161A]">Style des icônes</span>
              <div className="flex items-center gap-1 p-1 bg-[#F3F2EE] rounded-xl">
                {(
                  [
                    {id: 'tinted', label: 'Teintées'},
                    {id: 'monochrome', label: 'Sobres'},
                    {id: 'text-only', label: 'Texte seul'},
                  ] as {id: IconStyle; label: string}[]
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onChangeConfig({iconStyle: item.id})}
                    className={segBtn(config.iconStyle === item.id)}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Native Phone Icons Toggle */}
            <button
              type="button"
              onClick={() => onChangeConfig({useNativeIcons: !config.useNativeIcons})}
              className="w-full py-2.5 border-t border-b border-[#ECECE8] flex items-center justify-between gap-4 text-left cursor-pointer"
            >
              <div>
                <p className="text-xs font-semibold text-[#14161A]">
                  Icônes natives du téléphone
                </p>
                <p className="text-[11px] text-[#6B7280] mt-0.5 leading-snug">
                  Affiche les vraies icônes d’origine Android sans recadrage forcé dans l’APK.
                </p>
              </div>
              <span
                className={`w-10 h-6 rounded-full p-0.5 transition-colors shrink-0 flex items-center ${
                  config.useNativeIcons ? 'justify-end' : 'bg-[#D6D6D0] justify-start'
                }`}
                style={config.useNativeIcons ? {backgroundColor: config.accentHex} : undefined}
                aria-hidden="true"
              >
                <span className="w-5 h-5 rounded-full bg-white shadow-sm" />
              </span>
            </button>

            {/* Icon Shape & Size */}
            <div className="flex flex-col gap-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#14161A]">
                  {config.useNativeIcons ? 'Forme (aperçu & secours)' : 'Forme des icônes'}
                </span>
                {config.useNativeIcons && (
                  <span className="text-[11px] text-[#6B7280]">Masque système actif</span>
                )}
              </div>
              <div
                className={`grid grid-cols-4 gap-1 p-1 bg-[#F3F2EE] rounded-xl ${
                  config.useNativeIcons ? 'opacity-70' : ''
                }`}
              >
                {(
                  [
                    {id: 'squircle', label: 'Galet'},
                    {id: 'circle', label: 'Rond'},
                    {id: 'rounded', label: 'Arrondi'},
                    {id: 'square', label: 'Carré'},
                  ] as {id: IconShape; label: string}[]
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onChangeConfig({iconShape: item.id})}
                    className={segBtn(config.iconShape === item.id)}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <label htmlFor="icon-size-range" className="text-xs font-semibold text-[#14161A]">
                  Taille des icônes
                </label>
                <span className="text-xs text-[#6B7280] tabular-nums">{config.iconSize} dp</span>
              </div>
              <input
                id="icon-size-range"
                type="range"
                min={42}
                max={58}
                value={config.iconSize}
                onChange={(e) => onChangeConfig({iconSize: Number(e.target.value)})}
                className="w-full accent-[#14161A] cursor-pointer"
              />
            </div>
          </>
        )}

        {mode === 'layout' && (
          <>
            {/* Package & Greeting */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="launcher-name" className="text-xs font-semibold text-[#14161A]">
                  Nom du lanceur
                </label>
                <input
                  id="launcher-name"
                  type="text"
                  value={config.launcherName}
                  onChange={(e) => onChangeConfig({launcherName: e.target.value})}
                  className="h-10 px-3 rounded-xl border border-[#DFDFDA] bg-[#FAF9F7] text-sm outline-none focus:border-[#14161A]"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="greeting-name" className="text-xs font-semibold text-[#14161A]">
                  Salutation personnalisée
                </label>
                <input
                  id="greeting-name"
                  type="text"
                  value={config.greetingName}
                  onChange={(e) => onChangeConfig({greetingName: e.target.value})}
                  placeholder="Ex. Bonjour Kenji"
                  className="h-10 px-3 rounded-xl border border-[#DFDFDA] bg-[#FAF9F7] text-sm outline-none focus:border-[#14161A]"
                />
              </div>
            </div>

            {/* Grid Columns & Rows */}
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <span className="text-xs font-semibold text-[#14161A]">Colonnes</span>
                <div className="flex gap-1 p-1 bg-[#F3F2EE] rounded-xl">
                  {([4, 5] as const).map((cols) => (
                    <button
                      key={cols}
                      type="button"
                      onClick={() => onChangeConfig({gridColumns: cols})}
                      className={segBtn(config.gridColumns === cols)}
                    >
                      {cols}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <span className="text-xs font-semibold text-[#14161A]">Lignes</span>
                <div className="flex gap-1 p-1 bg-[#F3F2EE] rounded-xl">
                  {([4, 5, 6] as const).map((rows) => (
                    <button
                      key={rows}
                      type="button"
                      onClick={() => onChangeConfig({gridRows: rows})}
                      className={segBtn(config.gridRows === rows)}
                    >
                      {rows}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Dock Size */}
            <div className="flex flex-col gap-2">
              <span className="text-xs font-semibold text-[#14161A]">Icônes dans le dock</span>
              <div className="flex gap-1 p-1 bg-[#F3F2EE] rounded-xl">
                {([3, 4, 5] as const).map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => onChangeConfig({dockSize: size})}
                    className={segBtn(config.dockSize === size)}
                  >
                    {size} applis
                  </button>
                ))}
              </div>
            </div>

            {/* Search Bar Position */}
            <div className="flex flex-col gap-2">
              <span className="text-xs font-semibold text-[#14161A]">Barre de recherche</span>
              <div className="flex gap-1 p-1 bg-[#F3F2EE] rounded-xl">
                {(
                  [
                    {id: 'top', label: 'Haut'},
                    {id: 'bottom', label: 'Bas'},
                    {id: 'hidden', label: 'Masquée'},
                  ] as {id: SearchBarPosition; label: string}[]
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onChangeConfig({searchBarPosition: item.id})}
                    className={segBtn(config.searchBarPosition === item.id)}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Behavior Toggles */}
            <div className="divide-y divide-[#ECECE8] border-t border-b border-[#ECECE8]">
              {(
                [
                  {
                    key: 'showLabels',
                    label: 'Afficher le nom des applications',
                    desc: 'Sous chaque icône sur l’écran d’accueil',
                  },
                  {
                    key: 'showNotifications',
                    label: 'Pastilles de notification',
                    desc: 'Compteur discret sur les icônes',
                  },
                  {
                    key: 'clock24h',
                    label: 'Format d’heure 24 heures',
                    desc: 'Synchronisé avec le code Android exporté',
                  },
                  {
                    key: 'enableGestures',
                    label: 'Gestes tactiles',
                    desc: 'Glisser vers le haut pour ouvrir le tiroir',
                  },
                ] as const
              ).map((item) => {
                const checked = config[item.key];
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => onChangeConfig({[item.key]: !checked})}
                    className="w-full py-3 flex items-center justify-between gap-4 text-left cursor-pointer"
                  >
                    <div>
                      <p className="text-xs font-semibold text-[#14161A]">{item.label}</p>
                      <p className="text-[11px] text-[#6B7280] mt-0.5">{item.desc}</p>
                    </div>
                    <span
                      className={`w-10 h-6 rounded-full p-0.5 transition-colors shrink-0 flex items-center ${
                        checked ? 'justify-end' : 'bg-[#D6D6D0] justify-start'
                      }`}
                      style={checked ? {backgroundColor: config.accentHex} : undefined}
                      aria-hidden="true"
                    >
                      <span className="w-5 h-5 rounded-full bg-white shadow-sm" />
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="pkg-id" className="text-xs font-semibold text-[#14161A]">
                Identifiant du paquet Android
              </label>
              <input
                id="pkg-id"
                type="text"
                value={config.packageId}
                onChange={(e) =>
                  onChangeConfig({
                    packageId: e.target.value.toLowerCase().replace(/[^a-z0-9.]/g, ''),
                  })
                }
                className="h-10 px-3 rounded-xl border border-[#DFDFDA] bg-[#FAF9F7] text-xs font-mono outline-none focus:border-[#14161A]"
              />
            </div>
          </>
        )}

        {mode === 'widgets' && (
          <>
            <div className="flex flex-col gap-2.5">
              <span className="text-xs font-semibold text-[#14161A]">Widget d’accueil principal</span>
              <div className="flex gap-1 p-1 bg-[#F3F2EE] rounded-xl">
                {(
                  [
                    {id: 'clock-weather', label: 'Horloge'},
                    {id: 'focus', label: 'Focus'},
                    {id: 'minimal', label: 'Minimal'},
                  ] as {id: WidgetStyle; label: string}[]
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onChangeConfig({widgetStyle: item.id})}
                    className={segBtn(config.widgetStyle === item.id)}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <label htmlFor="focus-minutes" className="text-xs font-semibold text-[#14161A]">
                  Durée d’une session Focus
                </label>
                <span className="text-xs text-[#6B7280] tabular-nums">
                  {config.focusMinutes} min
                </span>
              </div>
              <input
                id="focus-minutes"
                type="range"
                min={5}
                max={60}
                step={5}
                value={config.focusMinutes}
                onChange={(e) => onChangeConfig({focusMinutes: Number(e.target.value)})}
                className="w-full accent-[#14161A] cursor-pointer"
              />
            </div>

            <div className="pt-2 border-t border-[#ECECE8] flex flex-col gap-2 text-xs text-[#4B5563] leading-relaxed">
              <p className="font-semibold text-[#14161A]">Widgets actifs sur la page 2</p>
              <p>
                Le minuteur Pomodoro, le lecteur audio, la météo et vos notes rapides sont
                fonctionnels directement dans l’aperçu du téléphone.
              </p>
              <p>
                Vos notes sont enregistrées localement dans votre navigateur et conservées à chaque
                visite.
              </p>
            </div>
          </>
        )}

        {mode === 'apps' && (
          <>
            {/* Manage Folders */}
            <div className="flex flex-col gap-2.5">
              <span className="text-xs font-semibold text-[#14161A]">Dossiers d’accueil</span>
              <form onSubmit={handleFolderSubmit} className="flex gap-2">
                <input
                  type="text"
                  value={folderName}
                  onChange={(e) => setFolderName(e.target.value)}
                  placeholder="Nom du dossier (ex. Sport)"
                  className="flex-1 h-9 px-3 rounded-xl border border-[#DFDFDA] bg-[#FAF9F7] text-xs outline-none focus:border-[#14161A]"
                />
                <button
                  type="submit"
                  className="h-9 px-3 rounded-xl bg-[#14161A] text-white text-xs font-medium inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Créer
                </button>
              </form>
              <div className="flex flex-col divide-y divide-[#ECECE8]">
                {folders.map((folder) => {
                  const count = apps.filter((a) => a.folderId === folder.id).length;
                  return (
                    <div key={folder.id} className="py-2 flex items-center justify-between text-xs">
                      <span className="font-medium text-[#14161A]">
                        {folder.name}{' '}
                        <span className="text-[#6B7280] font-normal tabular-nums">
                          · {count} {count > 1 ? 'applis' : 'appli'}
                        </span>
                      </span>
                      <button
                        type="button"
                        onClick={() => onDeleteFolder(folder.id)}
                        className="p-1.5 text-[#6B7280] hover:text-red-600 cursor-pointer"
                        aria-label={`Supprimer le dossier ${folder.name}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Add Custom App Shortcut */}
            <form
              onSubmit={handleAppSubmit}
              className="flex flex-col gap-2.5 pt-4 border-t border-[#ECECE8]"
            >
              <span className="text-xs font-semibold text-[#14161A]">
                Ajouter un raccourci d’application
              </span>
              <input
                type="text"
                value={customAppName}
                onChange={(e) => setCustomAppName(e.target.value)}
                placeholder="Nom (ex. Signal, Notion...)"
                className="h-9 px-3 rounded-xl border border-[#DFDFDA] bg-[#FAF9F7] text-xs outline-none focus:border-[#14161A]"
              />
              <input
                type="text"
                value={customAppPkg}
                onChange={(e) => setCustomAppPkg(e.target.value)}
                placeholder="Paquet Android (optionnel)"
                className="h-9 px-3 rounded-xl border border-[#DFDFDA] bg-[#FAF9F7] text-xs font-mono outline-none focus:border-[#14161A]"
              />
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={customCategory}
                  onChange={(e) => setCustomCategory(e.target.value as AppCategory)}
                  className="h-9 px-2.5 rounded-xl border border-[#DFDFDA] bg-[#FAF9F7] text-xs outline-none"
                  aria-label="Catégorie"
                >
                  {APP_CATEGORIES.filter((c) => c !== 'Toutes').map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
                <select
                  value={customIconKey}
                  onChange={(e) => setCustomIconKey(e.target.value)}
                  className="h-9 px-2.5 rounded-xl border border-[#DFDFDA] bg-[#FAF9F7] text-xs outline-none"
                  aria-label="Icône"
                >
                  {AVAILABLE_ICON_KEYS.map((item) => (
                    <option key={item.key} value={item.key}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  {ACCENTS.map((a) => (
                    <button
                      key={a.id}
                      type="button"
                      onClick={() => setCustomColor(a.hex)}
                      className={`w-6 h-6 rounded-full cursor-pointer ${
                        customColor === a.hex ? 'ring-2 ring-offset-2 ring-[#14161A]' : ''
                      }`}
                      style={{backgroundColor: a.hex}}
                      aria-label={a.name}
                    />
                  ))}
                </div>
                <button
                  type="submit"
                  className="h-9 px-3.5 rounded-xl bg-[#14161A] text-white text-xs font-medium cursor-pointer whitespace-nowrap"
                >
                  Ajouter
                </button>
              </div>
            </form>

            {/* Hidden Apps */}
            {hiddenApps.length > 0 && (
              <div className="flex flex-col gap-2 pt-4 border-t border-[#ECECE8]">
                <span className="text-xs font-semibold text-[#14161A]">
                  Applications masquées ({hiddenApps.length})
                </span>
                {hiddenApps.map((app) => (
                  <div key={app.id} className="flex items-center justify-between text-xs py-1">
                    <span className="text-[#4B5563]">{app.name}</span>
                    <button
                      type="button"
                      onClick={() => onToggleHidden(app.id)}
                      className="inline-flex items-center gap-1 text-[#14161A] font-medium hover:underline cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      Afficher
                    </button>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {/* Footer Reset Action */}
        <div className="pt-4 border-t border-[#ECECE8] flex items-center justify-between">
          <span className="text-[11px] text-[#6B7280]">Modifications sauvegardées</span>
          <button
            type="button"
            onClick={onResetAll}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5A606B] hover:text-[#14161A] cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Réinitialiser
          </button>
        </div>
      </div>
    </div>
  );
}

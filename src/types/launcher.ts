export type ThemeMode = 'dark' | 'light' | 'glass' | 'minimal';
export type IconShape = 'squircle' | 'circle' | 'rounded' | 'square';
export type IconStyle = 'tinted' | 'monochrome' | 'text-only';
export type SearchBarPosition = 'top' | 'bottom' | 'hidden';
export type WidgetStyle = 'clock-weather' | 'focus' | 'minimal';
export type DrawerViewMode = 'grid' | 'list';
export type StudioTab = 'preview' | 'appearance' | 'widgets' | 'code';

export type AppCategory = 'Essentiels' | 'Médias' | 'Travail' | 'Outils' | 'Système';

export interface LauncherApp {
  id: string;
  name: string;
  packageName: string;
  category: AppCategory;
  iconKey: string;
  bgColor: string;
  fgColor: string;
  pinnedOnHome: boolean;
  inDock: boolean;
  hidden: boolean;
  folderId?: string | null;
  order: number;
  notificationCount?: number;
}

export interface LauncherFolder {
  id: string;
  name: string;
  order: number;
}

export interface WallpaperOption {
  id: string;
  name: string;
  subtitle: string;
  imageUrl?: string;
  fallbackGradient: string;
  tone: 'dark' | 'light';
}

export interface AccentOption {
  id: string;
  name: string;
  hex: string;
}

export interface LauncherConfig {
  launcherName: string;
  packageId: string;
  themeMode: ThemeMode;
  wallpaperId: string;
  wallpaperDim: number; // 0 to 70
  accentHex: string;
  iconShape: IconShape;
  iconStyle: IconStyle;
  useNativeIcons: boolean;
  iconSize: number; // 44 to 60 px inside phone
  gridColumns: 4 | 5;
  gridRows: 4 | 5 | 6;
  showLabels: boolean;
  dockSize: 3 | 4 | 5;
  searchBarPosition: SearchBarPosition;
  widgetStyle: WidgetStyle;
  drawerViewMode: DrawerViewMode;
  clock24h: boolean;
  showNotifications: boolean;
  enableGestures: boolean;
  focusMinutes: number;
  greetingName: string;
}

export interface QuickNote {
  id: string;
  text: string;
  done: boolean;
}

export interface MusicTrack {
  id: string;
  title: string;
  artist: string;
  durationSec: number;
}

export interface ProjectFile {
  path: string;
  group: 'Projet Gradle' | 'Manifeste & Ressources' | 'Code Kotlin' | 'Compilation Cloud' | 'Guide';
  language: 'kotlin' | 'xml' | 'gradle' | 'yaml' | 'markdown';
  content: string;
}

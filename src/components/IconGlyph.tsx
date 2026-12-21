import {
  Phone,
  MessageSquare,
  Camera,
  Globe,
  Music,
  MapPin,
  Calendar,
  FileText,
  Folder,
  Clock,
  Image,
  Mail,
  Settings,
  Calculator,
  CloudSun,
  Headphones,
  BookOpen,
  Wallet,
  Languages,
  Mic,
  Users,
  HardDrive,
  HeartPulse,
  Terminal,
  Compass,
  Video,
  CheckSquare,
  Bookmark,
  Zap,
  Sparkles,
  type LucideProps,
} from 'lucide-react';
import type {ComponentType} from 'react';

const ICON_MAP: Record<string, ComponentType<LucideProps>> = {
  phone: Phone,
  message: MessageSquare,
  camera: Camera,
  globe: Globe,
  music: Music,
  map: MapPin,
  calendar: Calendar,
  notes: FileText,
  folder: Folder,
  clock: Clock,
  image: Image,
  mail: Mail,
  settings: Settings,
  calculator: Calculator,
  weather: CloudSun,
  headphones: Headphones,
  book: BookOpen,
  wallet: Wallet,
  languages: Languages,
  mic: Mic,
  users: Users,
  drive: HardDrive,
  health: HeartPulse,
  terminal: Terminal,
  compass: Compass,
  video: Video,
  tasks: CheckSquare,
  bookmark: Bookmark,
  zap: Zap,
  sparkles: Sparkles,
};

interface IconGlyphProps {
  iconKey: string;
  className?: string;
  strokeWidth?: number;
}

export function IconGlyph({iconKey, className = 'w-5 h-5', strokeWidth = 1.9}: IconGlyphProps) {
  const Icon = ICON_MAP[iconKey] ?? Compass;
  return <Icon className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
}

export const AVAILABLE_ICON_KEYS = [
  {key: 'compass', label: 'Boussole'},
  {key: 'zap', label: 'Action'},
  {key: 'bookmark', label: 'Signet'},
  {key: 'tasks', label: 'Tâches'},
  {key: 'video', label: 'Vidéo'},
  {key: 'book', label: 'Lecture'},
  {key: 'wallet', label: 'Portefeuille'},
  {key: 'terminal', label: 'Terminal'},
  {key: 'music', label: 'Musique'},
  {key: 'camera', label: 'Photo'},
];

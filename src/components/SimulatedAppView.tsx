import {useState} from 'react';
import {
  ChevronLeft,
  Delete,
  Pin,
  PinOff,
  EyeOff,
  FolderInput,
  SlidersHorizontal,
  Plus,
  Check,
  Trash2,
  Camera,
} from 'lucide-react';
import type {LauncherApp, LauncherConfig, LauncherFolder, QuickNote} from '../types/launcher';
import {IconGlyph} from './IconGlyph';

interface SimulatedAppViewProps {
  app: LauncherApp;
  config: LauncherConfig;
  folders: LauncherFolder[];
  notes: QuickNote[];
  now: Date;
  onClose: () => void;
  onTogglePinHome: (appId: string) => void;
  onToggleDock: (appId: string) => void;
  onToggleHidden: (appId: string) => void;
  onMoveToFolder: (appId: string, folderId: string | null) => void;
  onOpenStudioSettings: () => void;
  onAddNote: (text: string) => void;
  onToggleNote: (id: string) => void;
  onDeleteNote: (id: string) => void;
}

export function SimulatedAppView({
  app,
  config,
  folders,
  notes,
  now,
  onClose,
  onTogglePinHome,
  onToggleDock,
  onToggleHidden,
  onMoveToFolder,
  onOpenStudioSettings,
  onAddNote,
  onToggleNote,
  onDeleteNote,
}: SimulatedAppViewProps) {
  const [calcExpr, setCalcExpr] = useState('0');
  const [newNoteText, setNewNoteText] = useState('');

  const isLight = config.themeMode === 'light';
  const surface = isLight ? 'bg-[#F8F8F6] text-[#14161A]' : 'bg-[#0F1216] text-[#F1F3F5]';
  const subtle = isLight ? 'text-[#5C6470]' : 'text-[#9BA3B0]';
  const card = isLight
    ? 'bg-white border border-black/8'
    : 'bg-white/[0.06] border border-white/10';

  const handleCalcPress = (key: string) => {
    if (key === 'C') {
      setCalcExpr('0');
      return;
    }
    if (key === 'DEL') {
      setCalcExpr((prev) => (prev.length <= 1 ? '0' : prev.slice(0, -1)));
      return;
    }
    if (key === '=') {
      try {
        // Safe arithmetic evaluation limited to digits, operators, decimals, parens
        const sanitized = calcExpr.replace(/[^0-9+\-*/().]/g, '');
        if (!sanitized) return;
        const result = Function(`"use strict"; return (${sanitized})`)();
        if (typeof result === 'number' && Number.isFinite(result)) {
          setCalcExpr(String(Number(result.toFixed(6))));
        } else {
          setCalcExpr('Erreur');
        }
      } catch {
        setCalcExpr('Erreur');
      }
      return;
    }
    setCalcExpr((prev) => (prev === '0' || prev === 'Erreur' ? key : prev + key));
  };

  const formattedClock = now.toLocaleTimeString('fr-FR', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: !config.clock24h,
  });

  const handleNoteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newNoteText.trim();
    if (!trimmed) return;
    onAddNote(trimmed);
    setNewNoteText('');
  };

  return (
    <div
      className={`absolute inset-0 z-40 flex flex-col ${surface} transition-opacity duration-200`}
      role="dialog"
      aria-label={`Aperçu de ${app.name}`}
    >
      {/* App top header */}
      <div className="pt-9 px-4 pb-3 flex items-center justify-between border-b border-current/10 shrink-0">
        <button
          type="button"
          onClick={onClose}
          className="inline-flex items-center gap-1 text-xs font-medium min-h-[36px] pr-2 opacity-85 hover:opacity-100 transition-opacity cursor-pointer whitespace-nowrap"
        >
          <ChevronLeft className="w-4 h-4" />
          Retour
        </button>
        <span className="text-sm font-semibold truncate max-w-[160px]">{app.name}</span>
        <div className="w-14" aria-hidden="true" />
      </div>

      {/* App interior body */}
      <div className="flex-1 overflow-y-auto phone-scroll p-4 flex flex-col gap-4">
        {app.id === 'calculator' ? (
          <div className="flex-1 flex flex-col justify-end gap-4 pb-2">
            <div className={`rounded-2xl p-4 text-right ${card}`}>
              <p className={`text-[11px] mb-1 ${subtle}`}>Calcul rapide</p>
              <p className="text-3xl font-semibold tabular-nums break-all">{calcExpr}</p>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {['C', '(', ')', 'DEL', '7', '8', '9', '/', '4', '5', '6', '*', '1', '2', '3', '-', '0', '.', '=', '+'].map(
                (key) => {
                  const isEqual = key === '=';
                  const isOp = ['/', '*', '-', '+', 'C', 'DEL', '(', ')'].includes(key);
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => handleCalcPress(key)}
                      style={isEqual ? {backgroundColor: config.accentHex} : undefined}
                      className={`h-12 rounded-xl text-sm font-semibold tabular-nums flex items-center justify-center transition-transform active:scale-95 cursor-pointer ${
                        isEqual
                          ? 'text-white'
                          : isOp
                            ? isLight
                              ? 'bg-black/8 text-[#14161A]'
                              : 'bg-white/12 text-white'
                            : card
                      }`}
                    >
                      {key === 'DEL' ? <Delete className="w-4 h-4" /> : key}
                    </button>
                  );
                },
              )}
            </div>
          </div>
        ) : app.id === 'notes' ? (
          <div className="flex flex-col gap-3">
            <form onSubmit={handleNoteSubmit} className="flex gap-2">
              <input
                type="text"
                value={newNoteText}
                onChange={(e) => setNewNoteText(e.target.value)}
                placeholder="Nouvelle note..."
                className={`flex-1 h-10 px-3 rounded-xl text-xs outline-none ${card}`}
              />
              <button
                type="submit"
                style={{backgroundColor: config.accentHex}}
                className="w-10 h-10 rounded-xl text-white flex items-center justify-center shrink-0 cursor-pointer active:scale-95 transition-transform"
                aria-label="Ajouter la note"
              >
                <Plus className="w-4 h-4" />
              </button>
            </form>
            <div className="flex flex-col gap-2">
              {notes.map((note) => (
                <div key={note.id} className={`rounded-xl px-3 py-2.5 flex items-center gap-2.5 ${card}`}>
                  <button
                    type="button"
                    onClick={() => onToggleNote(note.id)}
                    style={
                      note.done
                        ? {backgroundColor: config.accentHex, borderColor: config.accentHex}
                        : undefined
                    }
                    className={`w-5 h-5 rounded-md border shrink-0 flex items-center justify-center cursor-pointer ${
                      note.done ? 'text-white' : 'border-current/30'
                    }`}
                    aria-label={note.done ? 'Marquer non terminée' : 'Marquer terminée'}
                  >
                    {note.done && <Check className="w-3 h-3" />}
                  </button>
                  <span className={`text-xs flex-1 ${note.done ? 'line-through opacity-50' : ''}`}>
                    {note.text}
                  </span>
                  <button
                    type="button"
                    onClick={() => onDeleteNote(note.id)}
                    className="opacity-50 hover:opacity-100 p-1 cursor-pointer"
                    aria-label="Supprimer la note"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        ) : app.id === 'clock' ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center gap-2 py-8">
            <p className={`text-xs ${subtle}`}>Heure locale</p>
            <p className="text-4xl font-semibold tabular-nums tracking-tight">{formattedClock}</p>
            <p className={`text-xs mt-1 ${subtle}`}>
              {now.toLocaleDateString('fr-FR', {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
              })}
            </p>
          </div>
        ) : app.id === 'camera' ? (
          <div className="flex-1 flex flex-col justify-between gap-4">
            <div className="flex-1 rounded-2xl bg-[#1A1D22] border border-white/10 relative overflow-hidden flex items-center justify-center">
              <div className="absolute inset-4 border border-white/15 rounded-xl pointer-events-none" />
              <div className="text-center text-white/70 flex flex-col items-center gap-2">
                <Camera className="w-7 h-7" strokeWidth={1.5} />
                <span className="text-xs">Viseur simulé</span>
              </div>
            </div>
            <div className="flex items-center justify-center pb-2">
              <div className="w-14 h-14 rounded-full border-2 border-current/40 p-1">
                <div className="w-full h-full rounded-full bg-current opacity-80" />
              </div>
            </div>
          </div>
        ) : app.id === 'settings' ? (
          <div className="flex flex-col gap-3">
            <div className={`rounded-2xl p-4 ${card}`}>
              <p className="text-sm font-semibold mb-1">{config.launcherName}</p>
              <p className={`text-xs ${subtle}`}>
                Paquet Android : <span className="font-mono">{config.packageId}</span>
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenStudioSettings();
                }}
                style={{backgroundColor: config.accentHex}}
                className="mt-3 w-full h-10 rounded-xl text-white text-xs font-medium inline-flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] transition-transform"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                Personnaliser l’apparence
              </button>
            </div>
            <div className={`rounded-2xl divide-y divide-current/10 ${card}`}>
              <div className="px-4 py-3 flex justify-between text-xs">
                <span className={subtle}>Grille d’accueil</span>
                <span className="font-medium tabular-nums">
                  {config.gridColumns} × {config.gridRows}
                </span>
              </div>
              <div className="px-4 py-3 flex justify-between text-xs">
                <span className={subtle}>Thème</span>
                <span className="font-medium capitalize">{config.themeMode}</span>
              </div>
              <div className="px-4 py-3 flex justify-between text-xs">
                <span className={subtle}>Forme des icônes</span>
                <span className="font-medium capitalize">{config.iconShape}</span>
              </div>
              <div className="px-4 py-3 flex justify-between text-xs">
                <span className={subtle}>Applications dans le dock</span>
                <span className="font-medium tabular-nums">{config.dockSize}</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center text-center gap-3 pt-8 pb-4">
            <div
              className="w-16 h-16 rounded-[26%] flex items-center justify-center shadow-sm"
              style={{backgroundColor: app.bgColor, color: app.fgColor}}
            >
              <IconGlyph iconKey={app.iconKey} className="w-7 h-7" />
            </div>
            <div>
              <h3 className="text-base font-semibold">{app.name}</h3>
              <p className={`text-[11px] font-mono mt-0.5 ${subtle}`}>{app.packageName}</p>
            </div>
            <p className={`text-xs max-w-[230px] leading-relaxed ${subtle}`}>
              Dans le projet Android exporté, cette icône ouvre directement l’application réelle
              installée sur votre téléphone.
            </p>
          </div>
        )}

        {/* Quick launcher actions for any app */}
        <div className={`mt-auto rounded-2xl p-3 flex flex-col gap-2 ${card}`}>
          <p className={`text-[11px] font-medium px-1 ${subtle}`}>Actions du lanceur</p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onTogglePinHome(app.id)}
              className="h-9 px-2.5 rounded-lg bg-current/8 hover:bg-current/12 text-[11px] font-medium flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              {app.pinnedOnHome ? (
                <>
                  <PinOff className="w-3.5 h-3.5" />
                  Retirer accueil
                </>
              ) : (
                <>
                  <Pin className="w-3.5 h-3.5" />
                  Épingler
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => onToggleDock(app.id)}
              className="h-9 px-2.5 rounded-lg bg-current/8 hover:bg-current/12 text-[11px] font-medium flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Pin className="w-3.5 h-3.5" />
              {app.inDock ? 'Retirer dock' : 'Mettre au dock'}
            </button>
          </div>
          {folders.length > 0 && (
            <div className="flex items-center gap-2 pt-1">
              <FolderInput className={`w-3.5 h-3.5 shrink-0 ${subtle}`} />
              <select
                value={app.folderId ?? ''}
                onChange={(e) => onMoveToFolder(app.id, e.target.value || null)}
                className={`flex-1 h-8 px-2 rounded-lg text-[11px] outline-none ${
                  isLight ? 'bg-black/5 text-[#14161A]' : 'bg-white/10 text-white'
                }`}
                aria-label="Déplacer dans un dossier"
              >
                <option value="" className="text-slate-900">
                  Aucun dossier
                </option>
                {folders.map((f) => (
                  <option key={f.id} value={f.id} className="text-slate-900">
                    Dossier : {f.name}
                  </option>
                ))}
              </select>
            </div>
          )}
          <button
            type="button"
            onClick={() => {
              onToggleHidden(app.id);
              onClose();
            }}
            className={`h-8 rounded-lg text-[11px] font-medium flex items-center justify-center gap-1.5 opacity-80 hover:opacity-100 cursor-pointer`}
          >
            <EyeOff className="w-3.5 h-3.5" />
            {app.hidden ? 'Afficher dans le tiroir' : 'Masquer du tiroir'}
          </button>
        </div>
      </div>

      {/* Android gesture bar */}
      <div className="py-2.5 flex justify-center shrink-0">
        <button
          type="button"
          onClick={onClose}
          className="w-28 h-1 rounded-full bg-current opacity-35 hover:opacity-65 transition-opacity cursor-pointer"
          aria-label="Revenir à l’écran d’accueil"
        />
      </div>
    </div>
  );
}
